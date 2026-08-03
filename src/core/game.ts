import { GameState, Position, Puzzle } from "./types.js";
import { createMask } from "./board.js";

export function createGameState(puzzle: Puzzle): GameState {
  const size = puzzle.size;
  const trees = createMask(size);
  for (const t of puzzle.trees) {
    trees[t.row][t.col] = true;
  }
  return { size, trees, tents: createMask(size) };
}

export function placeTent(state: GameState, pos: Position): GameState {
  if (state.trees[pos.row][pos.col]) return state;
  const tents = state.tents.map((row) => [...row]);
  tents[pos.row][pos.col] = true;
  return { ...state, tents };
}

export function removeTent(state: GameState, pos: Position): GameState {
  const tents = state.tents.map((row) => [...row]);
  tents[pos.row][pos.col] = false;
  return { ...state, tents };
}

export function toggleTent(state: GameState, pos: Position): GameState {
  if (state.tents[pos.row][pos.col]) {
    return removeTent(state, pos);
  }
  return placeTent(state, pos);
}

/** 用谜底帐篷布局覆盖当前帐篷，返回新状态 */
export function applySolution(state: GameState, puzzle: Puzzle): GameState {
  const tents = createMask(state.size);
  for (const pos of puzzle.solution) {
    tents[pos.row][pos.col] = true;
  }
  return { ...state, tents };
}
