// node --test tests/ で実行。
// memory / localStorage 両実装を同じスイートに通し、抽象層の互換性を保証する。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createRepositories,
  createErrorLog,
  createErrorRegion,
  regionsByImperceptibility,
  wordProgress,
  DEFAULT_USER_ID,
} from "../src/acoustic/index.js";

/** Node 用の localStorage 互換スタブ */
function makeStorageStub() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

const backends = [
  ["memory", () => createRepositories({ backend: "memory" })],
  ["local", () => createRepositories({ backend: "local", storage: makeStorageStub() })],
];

for (const [name, make] of backends) {
  test(`[${name}] 誤答ログの追加とユーザー別取得`, async () => {
    const { errorLogs } = make();
    await errorLogs.add({
      word: "셋",
      meaning: "3",
      correct_phoneme_count: 3,
      answered_count: 2,
      heard_pattern: "子母",
      error_regions: [{ position: "final", type: "deletion", phoneme: "t̚" }],
    });
    const logs = await errorLogs.listByUser(DEFAULT_USER_ID);
    assert.equal(logs.length, 1);
    assert.equal(logs[0].word, "셋");
    assert.equal(logs[0].user_id, DEFAULT_USER_ID);
    assert.ok(logs[0].id);
    assert.ok(logs[0].created_at);
    assert.deepEqual(logs[0].error_regions[0], {
      position: "final",
      type: "deletion",
      phoneme: "t̚",
    });
    // 別ユーザーには見えない
    assert.deepEqual(await errorLogs.listByUser("someone-else"), []);
  });

  test(`[${name}] 同一語の再測定推移`, async () => {
    const { errorLogs } = make();
    await errorLogs.add({
      word: "운동화",
      meaning: "運動靴",
      correct_phoneme_count: 8,
      answered_count: 6,
      heard_pattern: "",
      created_at: "2026-07-01T00:00:00.000Z",
      error_regions: [{ position: "final", type: "deletion", phoneme: "ŋ" }],
    });
    await errorLogs.add({
      word: "운동화",
      meaning: "運動靴",
      correct_phoneme_count: 8,
      answered_count: 8,
      heard_pattern: "",
      created_at: "2026-07-04T00:00:00.000Z",
      error_regions: [],
    });
    const progress = wordProgress(await errorLogs.listByWord(DEFAULT_USER_ID, "운동화"));
    assert.deepEqual(
      progress.map((p) => p.answered_count),
      [6, 8],
    );
  });

  test(`[${name}] 語彙マスタの upsert と音響領域タグ検索`, async () => {
    const { words } = make();
    const saved = await words.upsert({
      word: "설렁탕",
      meaning_ja: "ソルロンタン",
      phoneme_count: 9,
      phonemes: [],
      regions: ["流音重複", "終声鼻音"],
      audio_ref: "https://example.com/audio.mp3#t=1.2,3.4",
    });
    await words.upsert({
      word: "셋",
      meaning_ja: "3",
      phoneme_count: 3,
      regions: ["終声閉鎖音"],
    });
    assert.equal((await words.listAll()).length, 2);
    assert.equal((await words.getById(saved.id))?.word, "설렁탕");
    const hits = await words.listByRegion("流音重複");
    assert.deepEqual(
      hits.map((w) => w.word),
      ["설렁탕"],
    );
    // upsert は同一 id を上書きする
    await words.upsert({ ...saved, meaning_ja: "ソルロンタン（牛骨スープ）" });
    assert.equal((await words.listAll()).length, 2);
    assert.equal((await words.getById(saved.id)).meaning_ja, "ソルロンタン（牛骨スープ）");
  });
}

test("バリデーション: 不正な位置/タイプ、意味なしを拒否する", () => {
  assert.throws(() => createErrorRegion({ position: "coda", type: "deletion", phoneme: "t̚" }));
  assert.throws(() => createErrorRegion({ position: "final", type: "swap", phoneme: "t̚" }));
  assert.throws(() =>
    createErrorLog({
      word: "셋",
      meaning: "", // 意味は必須（音だけの訓練にしない）
      correct_phoneme_count: 3,
      answered_count: 2,
      heard_pattern: "子母",
    }),
  );
});

test("知覚不能順: 誤答回数の多い領域が先頭に来る", () => {
  const logs = [
    createErrorLog({
      word: "셋",
      meaning: "3",
      correct_phoneme_count: 3,
      answered_count: 2,
      heard_pattern: "子母",
      error_regions: [{ position: "final", type: "deletion", phoneme: "t̚" }],
    }),
    createErrorLog({
      word: "곧",
      meaning: "すぐ",
      correct_phoneme_count: 3,
      answered_count: 2,
      heard_pattern: "子母",
      error_regions: [{ position: "final", type: "deletion", phoneme: "t̚" }],
    }),
    createErrorLog({
      word: "설렁탕",
      meaning: "ソルロンタン",
      correct_phoneme_count: 9,
      answered_count: 7,
      heard_pattern: "",
      error_regions: [{ position: "medial", type: "merger", phoneme: "l:" }],
    }),
  ];
  const ranked = regionsByImperceptibility(logs);
  assert.equal(ranked[0].key, "final:deletion:t̚");
  assert.equal(ranked[0].errorCount, 2);
  assert.equal(ranked[1].key, "medial:merger:l:");
});
