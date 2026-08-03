import { insertEntry } from "./rank.js";
import type { PlayerProfile, ScoreEntry } from "./types.js";

const PLAYER_KEY = "camping.player.v1";
const SCORES_KEY = "camping.scores.v1";

/**
 * localStorage 适配层：全仓库唯一直接接触浏览器存储的模块。
 * 读写全程容错：任何异常都静默降级为「空数据/写入失败」，不影响游戏主流程。
 */

function readJSON<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJSON(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** 读玩家档案；未命名或数据损坏返回 null */
export function loadPlayer(): PlayerProfile | null {
  const profile = readJSON<PlayerProfile>(PLAYER_KEY);
  if (!profile || typeof profile.name !== "string") return null;
  return profile;
}

/** 写玩家档案；失败返回 false */
export function savePlayer(name: string): boolean {
  const existing = loadPlayer();
  const profile: PlayerProfile = {
    name,
    createdAt: existing?.createdAt ?? Date.now(),
    updatedAt: Date.now(),
  };
  return writeJSON(PLAYER_KEY, profile);
}

function loadAllScores(): Record<string, ScoreEntry[]> {
  const data = readJSON<Record<string, ScoreEntry[]>>(SCORES_KEY);
  if (!data || typeof data !== "object" || Array.isArray(data)) return {};
  return data;
}

/** 读某题的成绩列表（未录过返回空数组） */
export function loadScoresFor(puzzleId: string): ScoreEntry[] {
  const all = loadAllScores();
  const list = all[puzzleId];
  return Array.isArray(list) ? list : [];
}

/** 列出已有成绩记录的题目 id */
export function loadScorePuzzles(): string[] {
  const all = loadAllScores();
  return Object.keys(all).filter((id) => (all[id]?.length ?? 0) > 0);
}

/** 插入一条成绩（自动容量裁剪）；失败返回 false */
export function saveEntry(puzzleId: string, entry: ScoreEntry): boolean {
  const all = loadAllScores();
  all[puzzleId] = insertEntry(all[puzzleId] ?? [], entry);
  return writeJSON(SCORES_KEY, all);
}

/** 改名：更新玩家档案并批量同步全部历史成绩中的名字；任一失败返回 false */
export function renamePlayer(oldName: string, newName: string): boolean {
  if (oldName === newName) return true;
  const all = loadAllScores();
  for (const list of Object.values(all)) {
    for (const entry of list) {
      if (entry.name === oldName) entry.name = newName;
    }
  }
  const okScores = writeJSON(SCORES_KEY, all);
  const okPlayer = savePlayer(newName);
  return okScores && okPlayer;
}
