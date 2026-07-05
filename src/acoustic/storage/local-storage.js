// localStorage 実装（Phase 1 の永続化）。
// レコードは docs/acoustic-region-module.md のテーブル定義そのままの snake_case
// JSON で保存するため、Phase 2 の Supabase 移行はエクスポート→INSERT で済む。
import { ErrorLogRepository, WordRepository } from "./repository.js";
import { createErrorLog, createWord } from "../models.js";

const ERROR_LOG_KEY = "acoustic:error_log";
const WORDS_KEY = "acoustic:words";

function readArray(storage, key) {
  const raw = storage.getItem(key);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeArray(storage, key, records) {
  storage.setItem(key, JSON.stringify(records));
}

export class LocalStorageErrorLogRepository extends ErrorLogRepository {
  /** @param {Storage} storage 省略時は globalThis.localStorage */
  constructor(storage = globalThis.localStorage) {
    super();
    this.storage = storage;
  }

  async add(errorLog) {
    const record = createErrorLog(errorLog);
    const logs = readArray(this.storage, ERROR_LOG_KEY);
    logs.push(record);
    writeArray(this.storage, ERROR_LOG_KEY, logs);
    return record;
  }

  async listByUser(userId) {
    return readArray(this.storage, ERROR_LOG_KEY)
      .filter((l) => l.user_id === userId)
      .sort((a, b) => a.created_at.localeCompare(b.created_at));
  }

  async listByWord(userId, word) {
    return (await this.listByUser(userId)).filter((l) => l.word === word);
  }
}

export class LocalStorageWordRepository extends WordRepository {
  /** @param {Storage} storage 省略時は globalThis.localStorage */
  constructor(storage = globalThis.localStorage) {
    super();
    this.storage = storage;
  }

  #readAll() {
    return readArray(this.storage, WORDS_KEY);
  }

  async upsert(word) {
    const record = createWord(word);
    const words = this.#readAll().filter((w) => w.id !== record.id);
    words.push(record);
    writeArray(this.storage, WORDS_KEY, words);
    return record;
  }

  async getById(id) {
    return this.#readAll().find((w) => w.id === id) ?? null;
  }

  async listAll() {
    return this.#readAll();
  }

  async listByRegion(regionTag) {
    return this.#readAll().filter((w) => w.regions.includes(regionTag));
  }
}
