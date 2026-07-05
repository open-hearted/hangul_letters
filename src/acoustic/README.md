# 音響領域学習モジュール（Phase 1 骨格）

設計: [docs/acoustic-region-module.md](../../docs/acoustic-region-module.md)

## 構成

- `models.js` — データモデル（error_log / words / error_regions）。フィールド名は Phase 2 の Supabase テーブル定義と同じ snake_case
- `storage/repository.js` — リポジトリ抽象（Promise ベース）。error_log に delete は意図的に存在しない
- `storage/local-storage.js` — localStorage 実装（Phase 1 の永続化）
- `storage/memory.js` — インメモリ実装（テスト用）
- `stats.js` — 音響領域ごとの誤答集計（知覚不能順）と同一語の再測定推移
- `index.js` — 入口。呼び出し側は `createRepositories()` だけに依存する

## 使い方

```js
import { createRepositories, DEFAULT_USER_ID } from "./src/acoustic/index.js";

const { errorLogs, words } = createRepositories(); // ブラウザでは localStorage に永続化

await errorLogs.add({
  word: "셋",
  meaning: "3",
  correct_phoneme_count: 3,
  answered_count: 2,
  heard_pattern: "子母",
  error_regions: [{ position: "final", type: "deletion", phoneme: "t̚" }],
});
```

Phase 2 では `createRepositories({ backend: "supabase" })` を足すだけで呼び出し側は変わらない想定。

## テスト

```sh
node --test tests/acoustic.test.mjs
```
