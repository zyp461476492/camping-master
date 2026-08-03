import { GameState, Position, Puzzle, Targets, Violation } from "./types.js";
import { neighbors4, neighbors8, countRowTents, countColTents } from "./board.js";

function collectTents(state: GameState): Position[] {
  const tents: Position[] = [];
  for (let r = 0; r < state.size; r++) {
    for (let c = 0; c < state.size; c++) {
      if (state.tents[r][c]) tents.push({ row: r, col: c });
    }
  }
  return tents;
}

function collectTrees(state: GameState): Position[] {
  const trees: Position[] = [];
  for (let r = 0; r < state.size; r++) {
    for (let c = 0; c < state.size; c++) {
      if (state.trees[r][c]) trees.push({ row: r, col: c });
    }
  }
  return trees;
}

/** 查找当前状态的所有违规项（实时验证，只报告明显超出类违规） */
export function findViolations(state: GameState, targets: Targets): Violation[] {
  const violations: Violation[] = [];
  const size = state.size;
  const tents = collectTents(state);

  // 1. 帐篷八邻域冲突
  const adjacencyPairs = new Map<string, Position>();
  for (const tent of tents) {
    for (const n of neighbors8(tent, size)) {
      if (state.tents[n.row][n.col]) {
        const key = [tent, n]
          .sort((a, b) => a.row - b.row || a.col - b.col)
          .map((p) => `${p.row},${p.col}`)
          .join("|");
        if (!adjacencyPairs.has(key)) {
          adjacencyPairs.set(key, n);
          violations.push({
            kind: "adjacent-tents",
            positions: [tent, n],
          });
        }
      }
    }
  }

  // 2. 帐篷孤立：帐篷未邻接任何树桩
  for (const tent of tents) {
    const hasTreeNeighbor = neighbors4(tent, size).some(
      (p) => state.trees[p.row][p.col]
    );
    if (!hasTreeNeighbor) {
      violations.push({
        kind: "isolated-tent",
        positions: [tent],
      });
    }
  }

  // 3. 树桩过匹配：一个树桩邻接超过一个帐篷
  const trees = collectTrees(state);
  for (const tree of trees) {
    const adjacentTents = neighbors4(tree, size).filter(
      (p) => state.tents[p.row][p.col]
    );
    if (adjacentTents.length > 1) {
      violations.push({
        kind: "over-matched-tree",
        positions: [tree, ...adjacentTents],
      });
    }
  }

  // 4. 行超出目标
  for (let r = 0; r < size; r++) {
    if (countRowTents(state, r) > targets.rowTargets[r]) {
      violations.push({
        kind: "row-overflow",
        positions: [],
        row: r,
      });
    }
  }

  // 5. 列超出目标
  for (let c = 0; c < size; c++) {
    if (countColTents(state, c) > targets.colTargets[c]) {
      violations.push({
        kind: "col-overflow",
        positions: [],
        col: c,
      });
    }
  }

  return violations;
}

/** 判定谜题是否已完成 */
export function isSolved(state: GameState, puzzle: Puzzle): boolean {
  // 1. 实时违规必须为空
  const realTime = findViolations(state, puzzle);
  if (realTime.length > 0) return false;

  const tents = collectTents(state);
  const trees = collectTrees(state);

  // 2. 帐篷总数等于树桩数
  if (tents.length !== trees.length) return false;

  // 3. 每个树桩恰好匹配一个帐篷
  for (const tree of trees) {
    const adjacentTents = neighbors4(tree, state.size).filter(
      (p) => state.tents[p.row][p.col]
    );
    if (adjacentTents.length !== 1) return false;
  }

  // 4. 每个帐篷恰好匹配一个树桩
  for (const tent of tents) {
    const adjacentTrees = neighbors4(tent, state.size).filter(
      (p) => state.trees[p.row][p.col]
    );
    if (adjacentTrees.length !== 1) return false;
  }

  // 5. 行列计数无不足（实时只检查超出，完成时检查不足）
  for (let r = 0; r < state.size; r++) {
    if (countRowTents(state, r) !== puzzle.rowTargets[r]) return false;
  }
  for (let c = 0; c < state.size; c++) {
    if (countColTents(state, c) !== puzzle.colTargets[c]) return false;
  }

  return true;
}
