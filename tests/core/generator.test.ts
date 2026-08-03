import { describe, it, expect } from "vitest";
import { generatePuzzle, placeRandomTrees, assignTents, deriveTargets } from "../../src/core/index.js";
import { createMask } from "../../src/core/board.js";
import { parseBoard, isSolved, createGameState, GameState, Puzzle } from "../../src/core/index.js";

describe("placeRandomTrees", () => {
  it("places the requested number of trees on the board", () => {
    const trees = placeRandomTrees(6, 8);
    expect(trees).toHaveLength(8);
    const seen = new Set(trees.map((t) => `${t.row},${t.col}`));
    expect(seen.size).toBe(8);
  });
});

describe("deriveTargets", () => {
  it("counts tents per row and column", () => {
    const { rowTargets, colTargets } = deriveTargets(
      [
        { row: 0, col: 1 },
        { row: 2, col: 1 },
      ],
      4
    );
    expect(rowTargets).toEqual([1, 0, 1, 0]);
    expect(colTargets).toEqual([0, 2, 0, 0]);
  });
});

describe("assignTents", () => {
  it("finds a valid tent assignment for a simple tree layout", () => {
    const size = 4;
    const trees = [
      { row: 0, col: 0 },
      { row: 2, col: 2 },
    ];
    const treeMask = createMask(size);
    for (const t of trees) treeMask[t.row][t.col] = true;

    const solution = assignTents(trees, size, treeMask);
    expect(solution).not.toBeNull();
    expect(solution).toHaveLength(2);

    const state = parseBoard(
      Array.from({ length: size }, (_, r) =>
        Array.from({ length: size }, (_, c) => {
          if (treeMask[r][c]) return 0;
          if (solution!.some((p) => p.row === r && p.col === c)) return 1;
          return 2;
        })
      )
    );
    const puzzle: Puzzle = {
      size,
      trees,
      solution: solution!,
      ...deriveTargets(solution!, size),
    };
    expect(isSolved(state, puzzle)).toBe(true);
  });
});

describe("generatePuzzle", () => {
  it("generates a 6x6 puzzle with 8 trees and a solvable solution", () => {
    const puzzle = generatePuzzle({ size: 6, treeCount: 8 });
    expect(puzzle.size).toBe(6);
    expect(puzzle.trees).toHaveLength(8);
    expect(puzzle.solution).toHaveLength(8);
    expect(puzzle.rowTargets).toHaveLength(6);
    expect(puzzle.colTargets).toHaveLength(6);

    const state = createGameState(puzzle);
    for (const t of puzzle.solution) {
      state.tents[t.row][t.col] = true;
    }
    expect(isSolved(state, puzzle)).toBe(true);
  });

  it("generates a 4x4 puzzle with 4 trees", () => {
    const puzzle = generatePuzzle({ size: 4, treeCount: 4 });
    expect(puzzle.size).toBe(4);
    expect(puzzle.trees).toHaveLength(4);
    expect(puzzle.solution).toHaveLength(4);

    const state = createGameState(puzzle);
    for (const t of puzzle.solution) {
      state.tents[t.row][t.col] = true;
    }
    expect(isSolved(state, puzzle)).toBe(true);
  });
});
