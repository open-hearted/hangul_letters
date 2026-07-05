// 音響領域学習モジュール: データモデル
// docs/acoustic-region-module.md のテーブル定義に対応する。
// フィールド名は Phase 2 の Supabase 移行を見据えて snake_case のまま扱う。

/** 音響領域の「位置」: 初声 / 中声 / 終声 */
export const POSITIONS = Object.freeze(["initial", "medial", "final"]);

/** 音響領域の「タイプ」: 脱落 / 統合 / 過剰検出 */
export const ERROR_TYPES = Object.freeze(["deletion", "merger", "insertion"]);

/** 当面の固定ユーザーID（Phase 2 でログイン導入時に実IDへ差し替え） */
export const DEFAULT_USER_ID = "local-user";

function assert(cond, message) {
  if (!cond) throw new TypeError(message);
}

function isNonEmptyString(v) {
  return typeof v === "string" && v.length > 0;
}

function isNonNegativeInt(v) {
  return Number.isInteger(v) && v >= 0;
}

export function generateId() {
  return crypto.randomUUID();
}

/**
 * error_regions の1要素（位置 × タイプ × 音素）を検証して返す。
 * 例: { position: "final", type: "deletion", phoneme: "t̚" }
 */
export function createErrorRegion({ position, type, phoneme }) {
  assert(POSITIONS.includes(position), `position は ${POSITIONS.join("/")} のいずれか: ${position}`);
  assert(ERROR_TYPES.includes(type), `type は ${ERROR_TYPES.join("/")} のいずれか: ${type}`);
  assert(isNonEmptyString(phoneme), "phoneme は空でない文字列");
  return Object.freeze({ position, type, phoneme });
}

/**
 * 領域キー: 位置×タイプ×音素を1本の文字列に潰したもの。
 * 被覆率集計や「同じ音響領域」の判定に使う。
 */
export function regionKey({ position, type, phoneme }) {
  return `${position}:${type}:${phoneme}`;
}

/**
 * 誤答ログ1レコード（= 1回の出題結果）を生成する。
 * レコードは削除しない前提（過去の誤答が出題プールになる）。
 */
export function createErrorLog({
  id = generateId(),
  user_id = DEFAULT_USER_ID,
  word,
  meaning,
  correct_phoneme_count,
  answered_count,
  heard_pattern,
  error_regions = [],
  created_at = new Date().toISOString(),
}) {
  assert(isNonEmptyString(user_id), "user_id は必須");
  assert(isNonEmptyString(word), "word は必須");
  assert(isNonEmptyString(meaning), "meaning は必須（音だけの訓練にしない）");
  assert(isNonNegativeInt(correct_phoneme_count), "correct_phoneme_count は0以上の整数");
  assert(isNonNegativeInt(answered_count), "answered_count は0以上の整数");
  assert(typeof heard_pattern === "string", "heard_pattern は文字列");
  assert(Array.isArray(error_regions), "error_regions は配列");
  return Object.freeze({
    id,
    user_id,
    word,
    meaning,
    correct_phoneme_count,
    answered_count,
    heard_pattern,
    error_regions: Object.freeze(error_regions.map(createErrorRegion)),
    created_at,
  });
}

/**
 * 語彙マスタ1レコードを生成する。
 * regions はこの語が含む音響領域タグ（例: "終声閉鎖音", "流音重複"）。
 */
export function createWord({
  id = generateId(),
  word,
  meaning_ja,
  phoneme_count,
  phonemes = [],
  regions = [],
  audio_ref = null,
}) {
  assert(isNonEmptyString(word), "word は必須");
  assert(isNonEmptyString(meaning_ja), "meaning_ja は必須（音だけの訓練にしない）");
  assert(isNonNegativeInt(phoneme_count), "phoneme_count は0以上の整数");
  assert(Array.isArray(phonemes), "phonemes は配列");
  assert(Array.isArray(regions), "regions は配列");
  assert(audio_ref === null || isNonEmptyString(audio_ref), "audio_ref は文字列または null");
  return Object.freeze({
    id,
    word,
    meaning_ja,
    phoneme_count,
    phonemes: Object.freeze([...phonemes]),
    regions: Object.freeze([...regions]),
    audio_ref,
  });
}
