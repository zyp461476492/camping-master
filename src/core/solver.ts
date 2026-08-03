import { Mask, Position, Puzzle } from "./types.js";
import { createMask, neighbors4, neighbors8 } from "./board.js";

/** 非树桩格的推理状态 */
export type CellStatus = "candidate" | "excluded" | "confirmed";

export interface SolverResult {
  solved: boolean;
  tents: Position[];
  branchCount: number;
}

interface SolverState {
  size: number;
  trees: Mask;
  rowTargets: number[];
  colTargets: number[];
  status: CellStatus[][];
  rowTents: number[];
  colTents: number[];
}

interface SolverOutcome {
  solved: boolean;
  branchCount: number;
  tents: Position[];
}

type RuleResult = "changed" | "unchanged" | "contradiction";

const MAX_DEPTH = 64;

function initSolverState(puzzle: Puzzle): SolverState {
  const size = puzzle.size;
  const trees = createMask(size);
  for (const t of puzzle.trees) trees[t.row][t.col] = true;
  const status = Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) =>
      trees[r][c] ? "excluded" : "candidate"
    )
  );
  return {
    size,
    trees,
    rowTargets: [...puzzle.rowTargets],
    colTargets: [...puzzle.colTargets],
    status,
    rowTents: Array(size).fill(0),
    colTents: Array(size).fill(0),
  };
}

function cloneState(state: SolverState): SolverState {
  return {
    ...state,
    rowTargets: [...state.rowTargets],
    colTargets: [...state.colTargets],
    status: state.status.map((row) => [...row]),
    rowTents: [...state.rowTents],
    colTents: [...state.colTents],
  };
}

function collectTrees(state: SolverState): Position[] {
  const trees: Position[] = [];
  for (let r = 0; r < state.size; r++) {
    for (let c = 0; c < state.size; c++) {
      if (state.trees[r][c]) trees.push({ row: r, col: c });
    }
  }
  return trees;
}

function isConfirmed(state: SolverState, p: Position): boolean {
  return !state.trees[p.row][p.col] && state.status[p.row][p.col] === "confirmed";
}

function collectConfirmed(state: SolverState): Position[] {
  const tents: Position[] = [];
  for (let r = 0; r < state.size; r++) {
    for (let c = 0; c < state.size; c++) {
      if (state.status[r][c] === "confirmed") tents.push({ row: r, col: c });
    }
  }
  return tents;
}

function confirmCell(state: SolverState, p: Position): boolean {
  if (state.rowTents[p.row] >= state.rowTargets[p.row]) return false;
  if (state.colTents[p.col] >= state.colTargets[p.col]) return false;
  for (const n of neighbors8(p, state.size)) {
    if (isConfirmed(state, n)) return false;
  }
  state.status[p.row][p.col] = "confirmed";
  state.rowTents[p.row]++;
  state.colTents[p.col]++;
  return true;
}

/** 行满 / 列满：目标已达成 → 该行/列剩余候选全排除 */
function ruleRowColFullExclude(state: SolverState): RuleResult {
  let changed = false;
  for (let r = 0; r < state.size; r++) {
    if (state.rowTents[r] !== state.rowTargets[r]) continue;
    for (let c = 0; c < state.size; c++) {
      if (state.status[r][c] === "candidate") {
        state.status[r][c] = "excluded";
        changed = true;
      }
    }
  }
  for (let c = 0; c < state.size; c++) {
    if (state.colTents[c] !== state.colTargets[c]) continue;
    for (let r = 0; r < state.size; r++) {
      if (state.status[r][c] === "candidate") {
        state.status[r][c] = "excluded";
        changed = true;
      }
    }
  }
  return changed ? "changed" : "unchanged";
}

/** 邻接冲突：该格放帐篷 → 八邻域已有帐篷 → 标排除 */
function ruleAdjacentConflict(state: SolverState): RuleResult {
  let changed = false;
  for (let r = 0; r < state.size; r++) {
    for (let c = 0; c < state.size; c++) {
      if (state.status[r][c] !== "candidate") continue;
      for (const n of neighbors8({ row: r, col: c }, state.size)) {
        if (isConfirmed(state, n)) {
          state.status[r][c] = "excluded";
          changed = true;
          break;
        }
      }
    }
  }
  return changed ? "changed" : "unchanged";
}

/** 孤立必排：该格放帐篷 → 四邻域无树桩 → 标排除 */
function ruleIsolatedExclude(state: SolverState): RuleResult {
  let changed = false;
  for (let r = 0; r < state.size; r++) {
    for (let c = 0; c < state.size; c++) {
      if (state.status[r][c] !== "candidate") continue;
      const hasTree = neighbors4({ row: r, col: c }, state.size).some(
        (n) => state.trees[n.row][n.col]
      );
      if (!hasTree) {
        state.status[r][c] = "excluded";
        changed = true;
      }
    }
  }
  return changed ? "changed" : "unchanged";
}

/** 树桩已配：已有帐篷的树桩排除其余候选；过配则矛盾 */
function ruleTreeMatchedExclude(state: SolverState): RuleResult {
  let changed = false;
  for (const tree of collectTrees(state)) {
    const confirmed = neighbors4(tree, state.size).filter((p) => isConfirmed(state, p));
    if (confirmed.length > 1) return "contradiction";
    if (confirmed.length === 1) {
      for (const p of neighbors4(tree, state.size)) {
        if (state.status[p.row][p.col] === "candidate") {
          state.status[p.row][p.col] = "excluded";
          changed = true;
        }
      }
    }
  }
  return changed ? "changed" : "unchanged";
}

/** 树桩唯一候选 / 配对锁定：缺帐篷树桩只剩 1 个候选 → 确定 */
function ruleTreeUniqueConfirm(state: SolverState): RuleResult {
  let changed = false;
  for (const tree of collectTrees(state)) {
    const confirmed = neighbors4(tree, state.size).filter((p) => isConfirmed(state, p));
    if (confirmed.length > 0) continue;
    const candidates = neighbors4(tree, state.size).filter(
      (p) => state.status[p.row][p.col] === "candidate"
    );
    if (candidates.length === 0) return "contradiction";
    if (candidates.length === 1) {
      if (!confirmCell(state, candidates[0])) return "contradiction";
      changed = true;
    }
  }
  return changed ? "changed" : "unchanged";
}

/** 行列必满：剩余候选数 === 剩余目标数 → 全确定 */
function ruleRowColFullConfirm(state: SolverState): RuleResult {
  let changed = false;
  for (let r = 0; r < state.size; r++) {
    const remaining = state.rowTargets[r] - state.rowTents[r];
    if (remaining < 0) return "contradiction";
    const cells: Position[] = [];
    for (let c = 0; c < state.size; c++) {
      if (state.status[r][c] === "candidate") cells.push({ row: r, col: c });
    }
    if (remaining > cells.length) return "contradiction";
    if (remaining === cells.length && cells.length > 0) {
      for (const p of cells) {
        if (!confirmCell(state, p)) return "contradiction";
      }
      changed = true;
    }
  }
  for (let c = 0; c < state.size; c++) {
    const remaining = state.colTargets[c] - state.colTents[c];
    if (remaining < 0) return "contradiction";
    const cells: Position[] = [];
    for (let r = 0; r < state.size; r++) {
      if (state.status[r][c] === "candidate") cells.push({ row: r, col: c });
    }
    if (remaining > cells.length) return "contradiction";
    if (remaining === cells.length && cells.length > 0) {
      for (const p of cells) {
        if (!confirmCell(state, p)) return "contradiction";
      }
      changed = true;
    }
  }
  return changed ? "changed" : "unchanged";
}

function applyRules(state: SolverState): RuleResult {
  const rules = [
    ruleRowColFullExclude,
    ruleAdjacentConflict,
    ruleIsolatedExclude,
    ruleTreeMatchedExclude,
    ruleTreeUniqueConfirm,
    ruleRowColFullConfirm,
  ];
  let changed = false;
  for (const rule of rules) {
    const result = rule(state);
    if (result === "contradiction") return "contradiction";
    if (result === "changed") changed = true;
  }
  return changed ? "changed" : "unchanged";
}

function isComplete(state: SolverState): boolean {
  for (let r = 0; r < state.size; r++) {
    if (state.rowTents[r] !== state.rowTargets[r]) return false;
  }
  for (let c = 0; c < state.size; c++) {
    if (state.colTents[c] !== state.colTargets[c]) return false;
  }
  for (const tree of collectTrees(state)) {
    const confirmed = neighbors4(tree, state.size).filter((p) => isConfirmed(state, p));
    if (confirmed.length !== 1) return false;
  }
  return true;
}

/** 最约束优先：选候选最少的缺帐篷树桩作为分支点 */
function pickBranchTree(state: SolverState): Position | null {
  let best: Position | null = null;
  let bestCount = Infinity;
  for (const tree of collectTrees(state)) {
    const confirmed = neighbors4(tree, state.size).filter((p) => isConfirmed(state, p));
    if (confirmed.length > 0) continue;
    const candidates = neighbors4(tree, state.size).filter(
      (p) => state.status[p.row][p.col] === "candidate"
    );
    if (candidates.length < bestCount) {
      best = tree;
      bestCount = candidates.length;
    }
  }
  return best;
}

function solveAt(state: SolverState, depth: number): SolverOutcome {
  if (depth > MAX_DEPTH) return { solved: false, branchCount: 0, tents: [] };
  while (true) {
    const result = applyRules(state);
    if (result === "contradiction") return { solved: false, branchCount: 0, tents: [] };
    if (result === "unchanged") break;
  }
  if (isComplete(state)) return { solved: true, branchCount: 0, tents: collectConfirmed(state) };

  const tree = pickBranchTree(state);
  if (!tree) return { solved: false, branchCount: 0, tents: [] };

  const candidates = neighbors4(tree, state.size).filter(
    (p) => state.status[p.row][p.col] === "candidate"
  );
  let total = 1;
  for (const pos of candidates) {
    const next = cloneState(state);
    if (!confirmCell(next, pos)) continue;
    const sub = solveAt(next, depth + 1);
    total += sub.branchCount;
    if (sub.solved) {
      return { solved: true, branchCount: total, tents: sub.tents };
    }
  }
  return { solved: false, branchCount: total, tents: [] };
}

/** 逻辑求解：确定性规则循环 + 最约束优先分支回退，不依赖 puzzle.solution */
export function solveLogically(puzzle: Puzzle): SolverResult {
  const state = initSolverState(puzzle);
  const outcome = solveAt(state, 0);
  if (outcome.solved) {
    return { solved: true, tents: outcome.tents, branchCount: outcome.branchCount };
  }
  return { solved: false, tents: [], branchCount: Infinity };
}

/** 难度评分 = 纯逻辑求解所需的分支回退次数 */
export function difficultyScore(puzzle: Puzzle): number {
  return solveLogically(puzzle).branchCount;
}
