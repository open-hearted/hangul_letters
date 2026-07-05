// ストレージ抽象層。
// Phase 1 はローカル実装（memory / localStorage）、Phase 2 で Supabase 実装に
// 差し替える前提のインターフェース。全メソッドを Promise ベースにしてあるのは
// リモートストレージへの移行で呼び出し側を変えずに済ませるため。

/* eslint-disable no-unused-vars */

function notImplemented(name) {
  return Promise.reject(new Error(`${name} is not implemented`));
}

/**
 * 誤答ログのリポジトリ。
 * 意図的に delete を持たない: error_log は削除しない
 * （過去の誤答レコードが出題プールと「過去の自分との対決」の材料になる）。
 */
export class ErrorLogRepository {
  /** @returns {Promise<object>} 追加したレコード */
  add(errorLog) {
    return notImplemented("ErrorLogRepository.add");
  }

  /** ユーザーの全誤答ログを created_at 昇順で返す @returns {Promise<object[]>} */
  listByUser(userId) {
    return notImplemented("ErrorLogRepository.listByUser");
  }

  /** 同一語の再測定推移用: 特定の語のログを created_at 昇順で返す @returns {Promise<object[]>} */
  listByWord(userId, word) {
    return notImplemented("ErrorLogRepository.listByWord");
  }
}

/** 語彙マスタのリポジトリ。 */
export class WordRepository {
  /** id をキーに追加/更新する @returns {Promise<object>} */
  upsert(word) {
    return notImplemented("WordRepository.upsert");
  }

  /** @returns {Promise<object|null>} */
  getById(id) {
    return notImplemented("WordRepository.getById");
  }

  /** @returns {Promise<object[]>} */
  listAll() {
    return notImplemented("WordRepository.listAll");
  }

  /** 音響領域タグ（例: "終声閉鎖音"）を含む語彙を返す @returns {Promise<object[]>} */
  listByRegion(regionTag) {
    return notImplemented("WordRepository.listByRegion");
  }
}
