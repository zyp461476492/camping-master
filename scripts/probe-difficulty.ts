/** 探针 2：未过唯一解滤网前，generatePuzzle 的 difficultyScore 分布与唯一解关系 */
import { generatePuzzle, countSolutions } from "../src/core/generator.js";
import { solveLogically } from "../src/core/solver.js";

const SAMPLES = 500;

for (const treeCount of [8]) {
  const hist = new Map<number, number>();
  const uniqueHist = new Map<number, number>();
  let hardTotal = 0;
  let hardUnique = 0;
  const startedAt = Date.now();
  for (let i = 0; i < SAMPLES; i++) {
    const p = generatePuzzle({ size: 6, treeCount, maxAttempts: 200 });
    const r = solveLogically(p);
    if (!r.solved) continue;
    hist.set(r.branchCount, (hist.get(r.branchCount) ?? 0) + 1);
    if (r.branchCount >= 5) {
      hardTotal++;
      if (countSolutions(p) === 1) hardUnique++;
    }
    if (countSolutions(p) === 1) {
      uniqueHist.set(r.branchCount, (uniqueHist.get(r.branchCount) ?? 0) + 1);
    }
  }
  const fmt = (m: Map<number, number>) =>
    [...m.entries()].sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k}:${v}`).join(" ");
  console.log(`treeCount=${treeCount} all:    ${fmt(hist)}`);
  console.log(`treeCount=${treeCount} unique: ${fmt(uniqueHist)}`);
  console.log(`>=5 分支: ${hardTotal}/${SAMPLES}，其中唯一解 ${hardUnique}/${hardTotal} | ${((Date.now() - startedAt) / 1000).toFixed(1)}s`);
}
