import { describe, it, expect } from "vitest";
import {
  generatePuzzle,
  solveLogically,
  difficultyScore,
  isSolved,
  createGameState,
  Puzzle,
} from "../../src/core/index.js";

function findPuzzleByScore(predicate: (score: number) => boolean, maxTries = 500): Puzzle {
  for (let i = 0; i < maxTries; i++) {
    const puzzle = generatePuzzle({ size: 6, treeCount: 8 });
    if (predicate(solveLogically(puzzle).branchCount)) return puzzle;
  }
  throw new Error("no puzzle matching score predicate found in search budget");
}

function tentsState(puzzle: Puzzle, tents: { row: number; col: number }[]) {
  const state = createGameState(puzzle);
  for (const t of tents) state.tents[t.row][t.col] = true;
  return state;
}

describe("solveLogically", () => {
  it("solves a pure-logic puzzle with branchCount 0", () => {
    const puzzle = findPuzzleByScore((score) => score === 0);
    const result = solveLogically(puzzle);
    expect(result.solved).toBe(true);
    expect(result.branchCount).toBe(0);
    expect(isSolved(tentsState(puzzle, result.tents), puzzle)).toBe(true);
  });

  it("solves a backtracking puzzle with branchCount > 0 and a valid tent layout", () => {
    const puzzle = findPuzzleByScore((score) => score > 0);
    const result = solveLogically(puzzle);
    expect(result.solved).toBe(true);
    expect(result.branchCount).toBeGreaterThan(0);
    expect(result.tents).toHaveLength(puzzle.trees.length);
    expect(isSolved(tentsState(puzzle, result.tents), puzzle)).toBe(true);
  });

  it("returns unsolved with Infinity branchCount for an unsolvable puzzle", () => {
    const puzzle: Puzzle = {
      size: 2,
      trees: [
        { row: 0, col: 0 },
        { row: 0, col: 1 },
      ],
      rowTargets: [0, 2],
      colTargets: [1, 1],
      solution: [],
    };
    const result = solveLogically(puzzle);
    expect(result.solved).toBe(false);
    expect(result.tents).toEqual([]);
    expect(result.branchCount).toBe(Infinity);
  });
});

describe("difficultyScore", () => {
  it("matches solveLogically.branchCount", () => {
    for (let i = 0; i < 20; i++) {
      const puzzle = generatePuzzle({ size: 6, treeCount: 8 });
      expect(difficultyScore(puzzle)).toBe(solveLogically(puzzle).branchCount);
    }
  });

  it("returns 0 for a pure-logic puzzle and > 0 for a backtracking puzzle", () => {
    const pure = findPuzzleByScore((score) => score === 0);
    expect(difficultyScore(pure)).toBe(0);

    const hard = findPuzzleByScore((score) => score > 0);
    expect(difficultyScore(hard)).toBeGreaterThan(0);
  });
});

describe("solver via core index (no DOM dependency)", () => {
  it("can be called in a TypeScript-only environment", () => {
    const puzzle = generatePuzzle({ size: 6, treeCount: 8 });
    const result = solveLogically(puzzle);
    expect(Number.isFinite(difficultyScore(puzzle))).toBe(true);
    expect(typeof result.solved).toBe("boolean");
  });
});
