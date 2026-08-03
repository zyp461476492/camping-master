/**
 * 离线题库生成脚本（npm run gen-puzzles）。
 *
 * 行为（设计文档 docs/design-docs/levels-and-difficulty.md D5）：
 * 1. generateUniquePuzzle 生成候选（内部保证 countSolutions === 1）
 * 2. solveLogically 可解才入库，difficultyScore 按阈值分档
 * 3. 每档凑满 countPerLevel 条后全量重写三份 JSON（幂等），id 按序生成
 *
 * 调整难度阈值、每档数量或 treeCount：改下面 CONFIG / LEVELS 常量后重跑。
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { generateUniquePuzzle } from "../src/core/generator.js";
import { solveLogically } from "../src/core/solver.js";
import type { Position, Puzzle } from "../src/core/types.js";

const CONFIG = {
  size: 6,
  treeCount: 8,
  /** 每档目标条数（DEFAULT_COUNT_PER_LEVEL） */
  countPerLevel: 30,
  /** 单题重试上限（generateUniquePuzzle 内部预算），失败跳过 */
  puzzleMaxAttempts: 200,
  /** 全局候选上限，防止分档偏科导致死循环 */
  globalMaxAttempts: 20000,
} as const;

interface LevelDef {
  level: "beginner" | "intermediate" | "advanced";
  prefix: "beg" | "int" | "adv";
  min: number;
  max: number;
}

// 阈值 2026-08-03 按 6×6 唯一解实测分布重调（0 分支 ~85% / 1 分支 ~13% / ≥2 ~3-4%）；
// 原 0–1/2–4/≥5 在唯一解约束下高级档零产出，依据见 exec plan 调查结论。
const LEVELS: LevelDef[] = [
  { level: "beginner", prefix: "beg", min: 0, max: 0 },
  { level: "intermediate", prefix: "int", min: 1, max: 1 },
  { level: "advanced", prefix: "adv", min: 2, max: Infinity },
];

interface PuzzleRecord {
  id: string;
  size: number;
  trees: Position[];
  rowTargets: number[];
  colTargets: number[];
  difficulty: number;
}

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = join(repoRoot, "src", "puzzles", "data");

/** 树桩布局签名：同档内去重，避免同一盘面换 id 重复入库 */
function layoutKey(puzzle: Puzzle): string {
  return puzzle.trees
    .map((t) => `${t.row},${t.col}`)
    .sort()
    .join("|");
}

function levelOf(score: number): LevelDef | null {
  return LEVELS.find((l) => score >= l.min && score <= l.max) ?? null;
}

function main(): void {
  const buckets = new Map<LevelDef, { puzzle: Puzzle; score: number }[]>(
    LEVELS.map((l) => [l, []])
  );
  const seenLayouts = new Map<LevelDef, Set<string>>(LEVELS.map((l) => [l, new Set()]));

  let attempts = 0;
  let failed = 0;
  let unsolvable = 0;
  let duplicates = 0;
  let overflow = 0;
  const startedAt = Date.now();

  const allFull = () => LEVELS.every((l) => buckets.get(l)!.length >= CONFIG.countPerLevel);

  while (!allFull() && attempts < CONFIG.globalMaxAttempts) {
    attempts++;

    let puzzle: Puzzle;
    try {
      puzzle = generateUniquePuzzle({
        size: CONFIG.size,
        treeCount: CONFIG.treeCount,
        maxAttempts: CONFIG.puzzleMaxAttempts,
      });
    } catch {
      failed++;
      continue;
    }

    const solved = solveLogically(puzzle);
    if (!solved.solved) {
      unsolvable++;
      continue;
    }

    const level = levelOf(solved.branchCount);
    if (!level) continue;
    if (buckets.get(level)!.length >= CONFIG.countPerLevel) {
      overflow++;
      continue;
    }

    const key = layoutKey(puzzle);
    if (seenLayouts.get(level)!.has(key)) {
      duplicates++;
      continue;
    }
    seenLayouts.get(level)!.add(key);
    buckets.get(level)!.push({ puzzle, score: solved.branchCount });

    if (attempts % 200 === 0) {
      const progress = LEVELS.map((l) => `${l.level}=${buckets.get(l)!.length}`).join(" ");
      console.log(`... attempts=${attempts} ${progress}`);
    }
  }

  const stats = LEVELS.map(
    (l) => `${l.level}=${buckets.get(l)!.length}/${CONFIG.countPerLevel}`
  ).join(" ");
  const elapsed = ((Date.now() - startedAt) / 1000).toFixed(1);
  console.log(
    `candidates=${attempts} ${stats} | skipped: failed=${failed} unsolvable=${unsolvable} duplicates=${duplicates} overflow=${overflow} | ${elapsed}s`
  );

  if (!allFull()) {
    const short = LEVELS.filter((l) => buckets.get(l)!.length < CONFIG.countPerLevel)
      .map((l) => `${l.level} 缺 ${CONFIG.countPerLevel - buckets.get(l)!.length}`)
      .join("，");
    console.error(`题库未写盘：${short}。按 design 开放问题评估 treeCount 放宽后重跑。`);
    process.exit(1);
  }

  mkdirSync(dataDir, { recursive: true });
  for (const level of LEVELS) {
    const records: PuzzleRecord[] = buckets.get(level)!.map(({ puzzle: p, score }, i) => ({
      id: `${level.prefix}-${String(i + 1).padStart(4, "0")}`,
      size: p.size,
      trees: p.trees,
      rowTargets: p.rowTargets,
      colTargets: p.colTargets,
      difficulty: score,
    }));
    const body = `[\n${records.map((r) => `  ${JSON.stringify(r)}`).join(",\n")}\n]\n`;
    writeFileSync(join(dataDir, `${level.level}.json`), body, "utf8");
    console.log(`wrote src/puzzles/data/${level.level}.json (${records.length} 条)`);
  }
}

main();
