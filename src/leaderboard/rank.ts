import type { ScoreEntry } from "./types.js";

/** 每题最多保留的成绩条数（双榜 union 裁剪后不会超过此值） */
export const MAX_ENTRIES_PER_PUZZLE = 20;
/** 每个榜展示/保留的条目数 */
export const TOP_N = 10;

/** 升序比较：值小者优先；并列时完成时间早者优先 */
function compare(a: ScoreEntry, b: ScoreEntry, value: (e: ScoreEntry) => number): number {
  const diff = value(a) - value(b);
  if (diff !== 0) return diff;
  return a.completedAt - b.completedAt;
}

/** 按时长升序（最快时长榜） */
export function sortByTime(entries: ScoreEntry[]): ScoreEntry[] {
  return [...entries].sort((a, b) => compare(a, b, (e) => e.durationMs));
}

/** 按点击升序（最少点击榜） */
export function sortByClicks(entries: ScoreEntry[]): ScoreEntry[] {
  return [...entries].sort((a, b) => compare(a, b, (e) => e.clicks));
}

/** 同一成绩的身份键：同一玩家同一时刻只可能完成一次 */
function keyOf(e: ScoreEntry): string {
  return `${e.completedAt}:${e.clicks}:${e.durationMs}`;
}

/**
 * 插入新成绩并裁剪容量：超过上限时保留「时长 Top10 ∪ 点击 Top10」。
 * 返回排序后的新列表（按时长排序）；输入列表不做原地修改。
 */
export function insertEntry(list: ScoreEntry[], entry: ScoreEntry): ScoreEntry[] {
  const next = [...list, entry];
  if (next.length <= MAX_ENTRIES_PER_PUZZLE) return next;

  const byTime = sortByTime(next);
  const byClicks = sortByClicks(next);
  const kept = new Map<string, ScoreEntry>();
  for (const e of [...byTime.slice(0, TOP_N), ...byClicks.slice(0, TOP_N)]) {
    kept.set(keyOf(e), e);
  }
  return sortByTime([...kept.values()]);
}

function findRank(sorted: ScoreEntry[], entry: ScoreEntry): number | null {
  const index = sorted.findIndex(
    (e) =>
      e.completedAt === entry.completedAt &&
      e.clicks === entry.clicks &&
      e.durationMs === entry.durationMs
  );
  return index === -1 ? null : index + 1;
}

/** 时长榜 1-based 名次；未上榜返回 null */
export function rankByTime(entries: ScoreEntry[], entry: ScoreEntry): number | null {
  return findRank(sortByTime(entries), entry);
}

/** 点击榜 1-based 名次；未上榜返回 null */
export function rankByClicks(entries: ScoreEntry[], entry: ScoreEntry): number | null {
  return findRank(sortByClicks(entries), entry);
}

/** 毫秒格式化为 m:ss（如 0:05 / 12:34）；不足 1 秒显示 0:00 */
export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}
