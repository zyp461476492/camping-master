import { describe, it, expect } from "vitest";
import {
  countSolutions,
  createGameState,
  difficultyScore,
  isSolved,
  Puzzle,
} from "../../src/core/index.js";
import {
  Difficulty,
  PuzzleRecord,
  listByDifficulty,
  getPuzzle,
  randomPuzzle,
} from "../../src/puzzles/index.js";
import beginnerData from "../../src/puzzles/data/beginner.json";
import intermediateData from "../../src/puzzles/data/intermediate.json";
import advancedData from "../../src/puzzles/data/advanced.json";

/** 与 scripts/gen-puzzles.ts 的 LEVELS 阈值保持一致：初级=0 / 中级=1 / 高级>=2 */
const LEVELS: {
  level: Difficulty;
  prefix: string;
  records: PuzzleRecord[];
  inBand: (score: number) => boolean;
}[] = [
  { level: "beginner", prefix: "beg", records: beginnerData, inBand: (s) => s === 0 },
  { level: "intermediate", prefix: "int", records: intermediateData, inBand: (s) => s === 1 },
  { level: "advanced", prefix: "adv", records: advancedData, inBand: (s) => s >= 2 },
];

const ALL_RECORDS = LEVELS.flatMap((l) => l.records);

/** 记录不含 solution，占位空数组；countSolutions/difficultyScore 均不读取该字段 */
function toPuzzle(record: PuzzleRecord): Puzzle {
  return {
    size: record.size,
    trees: record.trees,
    rowTargets: record.rowTargets,
    colTargets: record.colTargets,
    solution: [],
  };
}

function solvedState(puzzle: Puzzle) {
  const state = createGameState(puzzle);
  for (const t of puzzle.solution) state.tents[t.row][t.col] = true;
  return state;
}

describe("puzzle bank integrity", () => {
  it("stores exactly 30 records per level with the six required fields and no solution", () => {
    for (const { level, records } of LEVELS) {
      expect(records, level).toHaveLength(30);
      for (const record of records) {
        expect(record.size, record.id).toBe(6);
        expect(record, record.id).not.toHaveProperty("solution");
        expect(Object.keys(record).sort(), record.id).toEqual([
          "colTargets",
          "difficulty",
          "id",
          "rowTargets",
          "size",
          "trees",
        ]);
      }
    }
  });

  it("has unique ids with the level prefix and zero-padded sequence", () => {
    const ids = ALL_RECORDS.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const { prefix, records } of LEVELS) {
      records.forEach((record, i) => {
        expect(record.id).toBe(`${prefix}-${String(i + 1).padStart(4, "0")}`);
      });
    }
  });

  it("every record has a unique solution", () => {
    for (const record of ALL_RECORDS) {
      expect(countSolutions(toPuzzle(record)), record.id).toBe(1);
    }
  });

  it("difficulty field matches a fresh difficultyScore and falls in the level band", () => {
    for (const { prefix, records, inBand } of LEVELS) {
      for (const record of records) {
        const recomputed = difficultyScore(toPuzzle(record));
        expect(recomputed, record.id).toBe(record.difficulty);
        expect(inBand(recomputed), `${record.id} (${prefix}) score=${recomputed}`).toBe(true);
      }
    }
  });

  it("materialized puzzles derive a solution that passes isSolved", () => {
    for (const { level } of LEVELS) {
      for (const puzzle of listByDifficulty(level)) {
        expect(isSolved(solvedState(puzzle), puzzle), puzzle.id).toBe(true);
      }
    }
  });
});

describe("puzzle bank reader", () => {
  it("getPuzzle returns the matching puzzle with a derived solution", () => {
    const puzzle = getPuzzle("int-0001");
    expect(puzzle).toBeDefined();
    expect(puzzle!.id).toBe("int-0001");
    expect(isSolved(solvedState(puzzle!), puzzle!)).toBe(true);
  });

  it("getPuzzle returns undefined for an unknown id", () => {
    expect(getPuzzle("nope-0000")).toBeUndefined();
  });

  it("randomPuzzle returns a puzzle from the requested level", () => {
    for (const { prefix, level } of LEVELS) {
      expect(randomPuzzle(level).id.startsWith(`${prefix}-`)).toBe(true);
    }
  });

  it("randomPuzzle honors excludeId when the level has more than one puzzle", () => {
    for (let i = 0; i < 50; i++) {
      expect(randomPuzzle("advanced", "adv-0003").id).not.toBe("adv-0003");
    }
  });
});
