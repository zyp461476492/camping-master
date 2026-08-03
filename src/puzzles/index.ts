/**
 * 题库读取层（设计文档 docs/design-docs/levels-and-difficulty.md D5/D6）。
 *
 * 静态 import 三份离线生成的 JSON，导出纯查询函数；不引入持久化或网络访问。
 * solution 不入库：物化 Puzzle 时对该条记录调一次 solveLogically 派生，
 * 派生值只存在于内存，永不落盘。
 *
 * 本文件固定不动，不随 `npm run gen-puzzles` 重写（脚本只全量重写 data/*.json）。
 */
import { solveLogically } from "../core/solver.js";
import type { Position, Puzzle } from "../core/types.js";
import beginnerData from "./data/beginner.json";
import intermediateData from "./data/intermediate.json";
import advancedData from "./data/advanced.json";

export type Difficulty = "beginner" | "intermediate" | "advanced";

/** 题库记录（与 scripts/gen-puzzles.ts 写盘结构一致，不存 solution） */
export interface PuzzleRecord {
  id: string;
  size: number;
  trees: Position[];
  rowTargets: number[];
  colTargets: number[];
  /** 生成时的 difficultyScore，审计/调档用 */
  difficulty: number;
}

/** 物化后的谜题：Puzzle + 题库 id（供题号徽章与连抽排除） */
export interface BankPuzzle extends Puzzle {
  id: string;
}

const BANK: Record<Difficulty, PuzzleRecord[]> = {
  beginner: beginnerData,
  intermediate: intermediateData,
  advanced: advancedData,
};

/** 单条记录物化为 BankPuzzle：调一次 solveLogically 派生 solution（唯一解已在入库时校验） */
function materialize(record: PuzzleRecord): BankPuzzle {
  const puzzle: Puzzle = {
    size: record.size,
    trees: record.trees,
    rowTargets: record.rowTargets,
    colTargets: record.colTargets,
    solution: [],
  };
  const solved = solveLogically(puzzle);
  if (!solved.solved) {
    throw new Error(`puzzle bank record ${record.id} is not logically solvable`);
  }
  return { ...puzzle, id: record.id, solution: solved.tents };
}

/** 按难度列出全部谜题（物化含派生 solution） */
export function listByDifficulty(level: Difficulty): BankPuzzle[] {
  return BANK[level].map(materialize);
}

/** 按 id 查找；未命中返回 undefined */
export function getPuzzle(id: string): BankPuzzle | undefined {
  for (const records of Object.values(BANK)) {
    const hit = records.find((r) => r.id === id);
    if (hit) return materialize(hit);
  }
  return undefined;
}

/** 随机抽题；题量大于 1 时可用 excludeId 排除上一题，避免连抽重复 */
export function randomPuzzle(level: Difficulty, excludeId?: string): BankPuzzle {
  const records = BANK[level];
  const pool =
    excludeId !== undefined && records.length > 1
      ? records.filter((r) => r.id !== excludeId)
      : records;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  return materialize(pick);
}
