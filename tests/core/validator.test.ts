import { describe, it, expect } from "vitest";
import { parseBoard, findViolations, isSolved, Position, GameState, Puzzle } from "../../src/core/index.js";

function puzzleFromState(state: GameState): Puzzle {
  const trees: Position[] = [];
  for (let r = 0; r < state.size; r++) {
    for (let c = 0; c < state.size; c++) {
      if (state.trees[r][c]) trees.push({ row: r, col: c });
    }
  }
  return {
    size: state.size,
    trees,
    solution: [],
    rowTargets: Array(state.size).fill(0),
    colTargets: Array(state.size).fill(0),
  };
}

describe("findViolations", () => {
  it("returns empty for an empty board", () => {
    const state = parseBoard([
      [2, 2, 2],
      [2, 2, 2],
      [2, 2, 2],
    ]);
    const puzzle = puzzleFromState(state);
    expect(findViolations(state, puzzle)).toEqual([]);
  });

  it("reports two tents that are diagonally adjacent", () => {
    // Tents at (1,1) and (2,2) are diagonal neighbors.
    // Each tent has its own 4-neighbor tree to avoid isolated-tent noise.
    const state = parseBoard([
      [2, 2, 2, 2],
      [0, 1, 2, 2],
      [2, 2, 1, 0],
      [2, 2, 2, 2],
    ]);
    const puzzle: Puzzle = {
      ...puzzleFromState(state),
      rowTargets: [0, 1, 1, 0],
      colTargets: [0, 1, 1, 0],
    };
    const violations = findViolations(state, puzzle);
    expect(violations.some((v) => v.kind === "adjacent-tents")).toBe(true);
  });

  it("does not report tents separated by one cell", () => {
    // Tents at (0,1) and (0,3) are separated by one cell, not adjacent.
    const state = parseBoard([
      [2, 1, 2, 1],
      [2, 0, 2, 0],
      [2, 2, 2, 2],
      [2, 2, 2, 2],
    ]);
    const puzzle: Puzzle = {
      ...puzzleFromState(state),
      rowTargets: [2, 0, 0, 0],
      colTargets: [0, 1, 0, 1],
    };
    expect(findViolations(state, puzzle)).toEqual([]);
  });

  it("reports an isolated tent with no adjacent tree", () => {
    const state = parseBoard([
      [1, 2, 2],
      [2, 2, 2],
      [2, 2, 2],
    ]);
    const puzzle = puzzleFromState(state);
    const violations = findViolations(state, puzzle);
    expect(violations.some((v) => v.kind === "isolated-tent")).toBe(true);
  });

  it("reports a tree matched by more than one tent", () => {
    const state = parseBoard([
      [1, 0, 1],
      [2, 2, 2],
      [2, 2, 2],
    ]);
    const puzzle = puzzleFromState(state);
    const violations = findViolations(state, puzzle);
    expect(violations.some((v) => v.kind === "over-matched-tree")).toBe(true);
  });

  it("reports row overflow", () => {
    const state = parseBoard([
      [1, 1, 2],
      [0, 2, 2],
      [2, 2, 2],
    ]);
    const puzzle: Puzzle = {
      ...puzzleFromState(state),
      rowTargets: [1, 0, 0],
      colTargets: [0, 0, 0],
    };
    const violations = findViolations(state, puzzle);
    expect(violations.some((v) => v.kind === "row-overflow")).toBe(true);
  });

  it("reports col overflow", () => {
    const state = parseBoard([
      [1, 2, 2],
      [1, 2, 2],
      [0, 2, 2],
    ]);
    const puzzle: Puzzle = {
      ...puzzleFromState(state),
      rowTargets: [0, 0, 0],
      colTargets: [1, 0, 0],
    };
    const violations = findViolations(state, puzzle);
    expect(violations.some((v) => v.kind === "col-overflow")).toBe(true);
  });
});

describe("isSolved", () => {
  it("returns true for a valid solved board", () => {
    const state = parseBoard([
      [0, 1, 2, 2],
      [2, 2, 2, 2],
      [2, 2, 0, 1],
      [2, 2, 2, 2],
    ]);
    const puzzle: Puzzle = {
      ...puzzleFromState(state),
      rowTargets: [1, 0, 1, 0],
      colTargets: [0, 1, 0, 1],
    };
    expect(isSolved(state, puzzle)).toBe(true);
  });

  it("returns false when tent count does not match tree count", () => {
    const state = parseBoard([
      [0, 1, 2],
      [2, 2, 2],
      [2, 2, 2],
    ]);
    const puzzle = puzzleFromState(state);
    expect(isSolved(state, puzzle)).toBe(false);
  });

  it("returns false when row targets are not met", () => {
    const state = parseBoard([
      [0, 1, 2],
      [2, 2, 2],
      [2, 2, 2],
    ]);
    const puzzle: Puzzle = {
      ...puzzleFromState(state),
      rowTargets: [0, 0, 0],
      colTargets: [0, 1, 0],
    };
    expect(isSolved(state, puzzle)).toBe(false);
  });
});
