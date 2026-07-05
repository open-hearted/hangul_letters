// インメモリ実装。テストおよび Node 環境での動作確認用。
import { ErrorLogRepository, WordRepository } from "./repository.js";
import { createErrorLog, createWord } from "../models.js";

export class MemoryErrorLogRepository extends ErrorLogRepository {
  #logs = [];

  async add(errorLog) {
    const record = createErrorLog(errorLog);
    this.#logs.push(record);
    return record;
  }

  async listByUser(userId) {
    return this.#logs
      .filter((l) => l.user_id === userId)
      .sort((a, b) => a.created_at.localeCompare(b.created_at));
  }

  async listByWord(userId, word) {
    return (await this.listByUser(userId)).filter((l) => l.word === word);
  }
}

export class MemoryWordRepository extends WordRepository {
  #words = new Map();

  async upsert(word) {
    const record = createWord(word);
    this.#words.set(record.id, record);
    return record;
  }

  async getById(id) {
    return this.#words.get(id) ?? null;
  }

  async listAll() {
    return [...this.#words.values()];
  }

  async listByRegion(regionTag) {
    return (await this.listAll()).filter((w) => w.regions.includes(regionTag));
  }
}
