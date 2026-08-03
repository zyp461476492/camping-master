import { Board, CellValue, GameState, Mask, Position } from "./types.js";

export function createMask(size: number): Mask {
  return Array.from({ length: size }, () => Array(size).fill(false));
}

export function cloneMask(mask: Mask): Mask {
  return mask.map((row) => [...row]);
}

/** 将二维数字棋盘解析为内部 GameState */
export function parseBoard(board: Board): GameState {
  if (board.length === 0) {
    throw new Error("Board cannot be empty");
  }
  const size = board.length;
  for (const row of board) {
    if (row.length !== size) {
      throw new Error("Board must be square");
    }
  }

  const trees = createMask(size);
  const tents = createMask(size);

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const value = board[r][c];
      if (value !== 0 && value !== 1 && value !== 2) {
        throw new Error(`Invalid cell value at (${r}, ${c}): ${value}`);
      }
      if (value === 0) trees[r][c] = true;
      if (value === 1) tents[r][c] = true;
    }
  }

  return { size, trees, tents };
}

/** 将内部 GameState 格式化为二维数字棋盘 */
export function formatState(state: GameState): Board {
  const board: CellValue[][] = [];
  for (let r = 0; r < state.size; r++) {
    const row: CellValue[] = [];
    for (let c = 0; c < state.size; c++) {
      if (state.trees[r][c]) row.push(0);
      else if (state.tents[r][c]) row.push(1);
      else row.push(2);
    }
    board.push(row);
  }
  return board;
}

/** 四邻域坐标 */
export function neighbors4(pos: Position, size: number): Position[] {
  const deltas = [
    { row: -1, col: 0 },
    { row: 1, col: 0 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
  ];
  return deltas
    .map((d) => ({ row: pos.row + d.row, col: pos.col + d.col }))
    .filter((p) => p.row >= 0 && p.row < size && p.col >= 0 && p.col < size);
}

/** 八邻域坐标 */
export function neighbors8(pos: Position, size: number): Position[] {
  const deltas = [
    { row: -1, col: -1 }, { row: -1, col: 0 }, { row: -1, col: 1 },
    { row: 0, col: -1 },                      { row: 0, col: 1 },
    { row: 1, col: -1 },  { row: 1, col: 0 },  { row: 1, col: 1 },
  ];
  return deltas
    .map((d) => ({ row: pos.row + d.row, col: pos.col + d.col }))
    .filter((p) => p.row >= 0 && p.row < size && p.col >= 0 && p.col < size);
}

export function countRowTents(state: GameState, row: number): number {
  return state.tents[row].filter(Boolean).length;
}

export function countColTents(state: GameState, col: number): number {
  let count = 0;
  for (let r = 0; r < state.size; r++) {
    if (state.tents[r][col]) count++;
  }
  return count;
}
