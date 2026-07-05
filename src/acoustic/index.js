// 音響領域学習モジュールの入口。
// 呼び出し側はここで生成したリポジトリだけに依存し、実装（localStorage /
// memory / 将来の Supabase）を直接 import しないこと。
import { MemoryErrorLogRepository, MemoryWordRepository } from "./storage/memory.js";
import {
  LocalStorageErrorLogRepository,
  LocalStorageWordRepository,
} from "./storage/local-storage.js";

export {
  POSITIONS,
  ERROR_TYPES,
  DEFAULT_USER_ID,
  createErrorRegion,
  createErrorLog,
  createWord,
  regionKey,
} from "./models.js";
export { aggregateErrorRegions, regionsByImperceptibility, wordProgress } from "./stats.js";

/**
 * ストレージ実装を選んでリポジトリ一式を返す。
 * Phase 2 ではここに backend: "supabase" を足すだけで呼び出し側は変わらない。
 *
 * @param {{backend?: "local"|"memory", storage?: Storage}} options
 *        storage は localStorage 互換オブジェクトの差し替え用（テスト等）
 * @returns {{errorLogs: import("./storage/repository.js").ErrorLogRepository,
 *            words: import("./storage/repository.js").WordRepository}}
 */
export function createRepositories({ backend = "local", storage } = {}) {
  switch (backend) {
    case "local":
      return {
        errorLogs: new LocalStorageErrorLogRepository(storage),
        words: new LocalStorageWordRepository(storage),
      };
    case "memory":
      return {
        errorLogs: new MemoryErrorLogRepository(),
        words: new MemoryWordRepository(),
      };
    default:
      throw new Error(`unknown backend: ${backend}`);
  }
}
