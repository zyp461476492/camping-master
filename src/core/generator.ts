import { Mask, Position, Puzzle } from "./types.js";
import { createMask, neighbors4, neighbors8 } from "./board.js";

export interface GeneratorOptions {
  size?: number;
  treeCount?: number;
  maxAttempts?: number;
}

function randomInt(max: number): number {
  return Math.floor(Math.random() * max);
}

/** 随机放置指定数量的树桩，保证不重叠 */
export function placeRandomTrees(size: number, treeCount: number): Position[] {
  if (treeCount > size * size) {
    throw new Error("treeCount exceeds board capacity");
  }
  const positions: Position[] = [];
  const occupied = createMask(size);

  let attempts = 0;
  while (positions.length < treeCount && attempts < size * size * 100) {
    attempts++;
    const row = randomInt(size);
    const col = randomInt(size);
    if (occupied[row][col]) continue;
    occupied[row][col] = true;
    positions.push({ row, col });
  }

  if (positions.length < treeCount) {
    throw new Error("Failed to place all trees");
  }
  return positions;
}

function cloneMask(mask: Mask): Mask {
  return mask.map((row) => [...row]);
}

function findValidTentPositions(tree: Position, size: number, trees: Mask, tents: Mask): Position[] {
  return neighbors4(tree, size).filter((p) => {
    if (trees[p.row][p.col] || tents[p.row][p.col]) return false;
    // 不能与已有帐篷八邻域相邻
    for (const n of neighbors8(p, size)) {
      if (tents[n.row][n.col]) return false;
    }
    // 候选位置不能邻接其他树桩（每个帐篷只能属于一个树桩）
    for (const n of neighbors4(p, size)) {
      if (trees[n.row][n.col] && (n.row !== tree.row || n.col !== tree.col)) {
        return false;
      }
    }
    return true;
  });
}

/** 回溯为每个树桩分配帐篷位 */
export function assignTents(trees: Position[], size: number, treeMask: Mask): Position[] | null {
  const tents = createMask(size);
  const result: Position[] = [];

  function backtrack(index: number): boolean {
    if (index === trees.length) return true;
    const tree = trees[index];
    const candidates = findValidTentPositions(tree, size, treeMask, tents);
    // 随机打乱候选顺序，增加生成多样性
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
    for (const pos of candidates) {
      tents[pos.row][pos.col] = true;
      result.push(pos);
      if (backtrack(index + 1)) return true;
      tents[pos.row][pos.col] = false;
      result.pop();
    }
    return false;
  }

  if (backtrack(0)) return result;
  return null;
}

/** 根据帐篷布局推导行列目标 */
export function deriveTargets(tents: Position[], size: number): { rowTargets: number[]; colTargets: number[] } {
  const rowTargets = Array(size).fill(0);
  const colTargets = Array(size).fill(0);
  for (const t of tents) {
    rowTargets[t.row]++;
    colTargets[t.col]++;
  }
  return { rowTargets, colTargets };
}

/** 生成包含谜面与谜底的完整 Puzzle */
export function generatePuzzle(options: GeneratorOptions = {}): Puzzle {
  const size = options.size ?? 6;
  const treeCount = options.treeCount ?? 8;
  const maxAttempts = options.maxAttempts ?? 200;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const trees = placeRandomTrees(size, treeCount);
    const treeMask = createMask(size);
    for (const t of trees) treeMask[t.row][t.col] = true;

    const solution = assignTents(trees, size, treeMask);
    if (solution) {
      const { rowTargets, colTargets } = deriveTargets(solution, size);
      return {
        size,
        trees,
        rowTargets,
        colTargets,
        solution,
      };
    }
  }

  throw new Error(`Failed to generate a puzzle after ${maxAttempts} attempts`);
}

/** 统计谜题的合法解数量；命中第 2 个解立即剪枝停止（只区分 1 / >=2 / 0） */
export function countSolutions(puzzle: Puzzle): number {
  const size = puzzle.size;
  const treeMask = createMask(size);
  for (const t of puzzle.trees) treeMask[t.row][t.col] = true;

  const tents = createMask(size);
  const rowCounts = Array(size).fill(0);
  const colCounts = Array(size).fill(0);
  let count = 0;

  function backtrack(index: number): boolean {
    if (count >= 2) return true;
    if (index === puzzle.trees.length) {
      for (let r = 0; r < size; r++) {
        if (rowCounts[r] !== puzzle.rowTargets[r]) return false;
      }
      for (let c = 0; c < size; c++) {
        if (colCounts[c] !== puzzle.colTargets[c]) return false;
      }
      count++;
      return count >= 2;
    }
    const tree = puzzle.trees[index];
    const candidates = findValidTentPositions(tree, size, treeMask, tents);
    for (const pos of candidates) {
      if (rowCounts[pos.row] >= puzzle.rowTargets[pos.row]) continue;
      if (colCounts[pos.col] >= puzzle.colTargets[pos.col]) continue;
      tents[pos.row][pos.col] = true;
      rowCounts[pos.row]++;
      colCounts[pos.col]++;
      if (backtrack(index + 1)) return true;
      tents[pos.row][pos.col] = false;
      rowCounts[pos.row]--;
      colCounts[pos.col]--;
    }
    return false;
  }

  backtrack(0);
  return count;
}

/** 生成唯一解谜题：在 generatePuzzle 之上校验 countSolutions === 1，否则重试 */
export function generateUniquePuzzle(options: GeneratorOptions = {}): Puzzle {
  const size = options.size ?? 6;
  const treeCount = options.treeCount ?? 8;
  const maxAttempts = options.maxAttempts ?? 200;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const puzzle = generatePuzzle({ size, treeCount });
    if (countSolutions(puzzle) === 1) return puzzle;
  }

  throw new Error(`Failed to generate a unique-solution puzzle after ${maxAttempts} attempts`);
}
