import { describe, it, expect } from "vitest";
import { createGameState, toggleTent, placeTent, removeTent, applySolution, Puzzle } from "../../src/core/index.js";

function samplePuzzle(): Puzzle {
  return {
    size: 4,
    trees: [
      { row: 0, col: 0 },
      { row: 2, col: 2 },
    ],
    solution: [
      { row: 0, col: 1 },
      { row: 2, col: 3 },
    ],
    rowTargets: [1, 0, 1, 0],
    colTargets: [0, 1, 0, 1],
  };
}

describe("createGameState", () => {
  it("initializes trees and an empty tents mask", () => {
    const puzzle = samplePuzzle();
    const state = createGameState(puzzle);
    expect(state.size).toBe(4);
    expect(state.trees[0][0]).toBe(true);
    expect(state.trees[2][2]).toBe(true);
    expect(state.tents.every((row) => row.every((v) => !v))).toBe(true);
  });
});

describe("toggleTent", () => {
  it("places a tent on empty ground", () => {
    const puzzle = samplePuzzle();
    const state = createGameState(puzzle);
    const next = toggleTent(state, { row: 0, col: 1 });
    expect(next.tents[0][1]).toBe(true);
    expect(state.tents[0][1]).toBe(false);
  });

  it("removes an existing tent", () => {
    const puzzle = samplePuzzle();
    const state = createGameState(puzzle);
    const placed = toggleTent(state, { row: 0, col: 1 });
    const removed = toggleTent(placed, { row: 0, col: 1 });
    expect(removed.tents[0][1]).toBe(false);
    expect(placed.tents[0][1]).toBe(true);
  });

  it("does not place a tent on a tree", () => {
    const puzzle = samplePuzzle();
    const state = createGameState(puzzle);
    const next = toggleTent(state, { row: 0, col: 0 });
    expect(next.tents[0][0]).toBe(false);
    expect(next.trees[0][0]).toBe(true);
  });

  it("does not mutate the original state", () => {
    const puzzle = samplePuzzle();
    const state = createGameState(puzzle);
    toggleTent(state, { row: 0, col: 1 });
    expect(state.tents[0][1]).toBe(false);
  });
});

describe("placeTent / removeTent", () => {
  it("placeTent adds a tent", () => {
    const puzzle = samplePuzzle();
    const state = createGameState(puzzle);
    const next = placeTent(state, { row: 1, col: 1 });
    expect(next.tents[1][1]).toBe(true);
  });

  it("removeTent clears a tent", () => {
    const puzzle = samplePuzzle();
    const state = createGameState(puzzle);
    const placed = placeTent(state, { row: 1, col: 1 });
    const cleared = removeTent(placed, { row: 1, col: 1 });
    expect(cleared.tents[1][1]).toBe(false);
  });
});

describe("applySolution", () => {
  it("places tents at every solution position without mutating original state", () => {
    const puzzle = samplePuzzle();
    const state = createGameState(puzzle);
    const next = applySolution(state, puzzle);
    for (const pos of puzzle.solution) {
      expect(next.tents[pos.row][pos.col]).toBe(true);
    }
    expect(next.tents[0][0]).toBe(false);
    expect(state.tents.every((row) => row.every((v) => !v))).toBe(true);
  });

  it("overwrites existing tents so only solution positions remain", () => {
    const puzzle = samplePuzzle();
    const state = createGameState(puzzle);
    const placed = placeTent(state, { row: 1, col: 1 });
    expect(placed.tents[1][1]).toBe(true);
    const next = applySolution(placed, puzzle);
    expect(next.tents[1][1]).toBe(false);
    for (const pos of puzzle.solution) {
      expect(next.tents[pos.row][pos.col]).toBe(true);
    }
  });
});
