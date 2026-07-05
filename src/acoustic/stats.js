// 進捗表示・出題選定の土台となる集計。
// 「正答率」ではなく音響領域ごとの検出成功率（被覆率）を数える。
import { regionKey } from "./models.js";

/**
 * 誤答ログ全体から音響領域ごとの誤答回数を集計する。
 * 出題ロジックの「知覚不能順」（誤答率の高い領域を優先）の材料。
 *
 * @param {object[]} errorLogs ErrorLogRepository.listByUser の結果
 * @returns {Map<string, {region: object, errorCount: number, lastErrorAt: string}>}
 *          regionKey → 集計値
 */
export function aggregateErrorRegions(errorLogs) {
  const stats = new Map();
  for (const log of errorLogs) {
    for (const region of log.error_regions) {
      const key = regionKey(region);
      const entry = stats.get(key) ?? { region, errorCount: 0, lastErrorAt: log.created_at };
      entry.errorCount += 1;
      if (log.created_at > entry.lastErrorAt) entry.lastErrorAt = log.created_at;
      stats.set(key, entry);
    }
  }
  return stats;
}

/**
 * 誤答回数の多い順（= 知覚不能順）に領域を並べて返す。
 * @param {object[]} errorLogs
 * @returns {{key: string, region: object, errorCount: number, lastErrorAt: string}[]}
 */
export function regionsByImperceptibility(errorLogs) {
  return [...aggregateErrorRegions(errorLogs).entries()]
    .map(([key, entry]) => ({ key, ...entry }))
    .sort((a, b) => b.errorCount - a.errorCount);
}

/**
 * 同一語の再測定推移（例: 운동화 6/8 → 8/8）。
 * @param {object[]} logsForWord ErrorLogRepository.listByWord の結果（created_at 昇順）
 * @returns {{created_at: string, answered_count: number, correct_phoneme_count: number}[]}
 */
export function wordProgress(logsForWord) {
  return logsForWord.map(({ created_at, answered_count, correct_phoneme_count }) => ({
    created_at,
    answered_count,
    correct_phoneme_count,
  }));
}
