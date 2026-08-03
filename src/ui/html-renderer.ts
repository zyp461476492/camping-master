import { GameState, Puzzle, Position, Violation } from "../core/index.js";
import { countRowTents, countColTents } from "../core/board.js";
import { formatDuration } from "../leaderboard/rank.js";
import { TREE_SVG, TENT_SVG } from "./assets.js";

export interface RenderOptions {
  onCellClick?: (pos: Position) => void;
}

function createPiece(content: string, animate: boolean): HTMLElement {
  const piece = document.createElement("div");
  piece.classList.add("piece");
  if (animate) piece.classList.add("pop-in");
  piece.innerHTML = content;
  return piece;
}

function createCell(
  state: GameState,
  row: number,
  col: number,
  violations: Violation[],
  isNewTent: boolean
): HTMLElement {
  const cell = document.createElement("button");
  cell.classList.add("cell");
  cell.dataset.row = String(row);
  cell.dataset.col = String(col);

  const isTree = state.trees[row][col];
  const isTent = state.tents[row][col];

  if (isTree) {
    cell.classList.add("tree");
    cell.appendChild(createPiece(TREE_SVG, false));
    cell.disabled = true;
    cell.setAttribute("aria-label", `树桩 ${row + 1}, ${col + 1}`);
  } else if (isTent) {
    cell.classList.add("tent");
    cell.appendChild(createPiece(TENT_SVG, isNewTent));
    cell.setAttribute("aria-label", `帐篷 ${row + 1}, ${col + 1}`);
  } else {
    cell.setAttribute("aria-label", `空地 ${row + 1}, ${col + 1}`);
  }

  const hasViolation = violations.some(
    (v) =>
      v.positions.some((p) => p.row === row && p.col === col) ||
      (v.row === row && v.kind === "row-overflow") ||
      (v.col === col && v.kind === "col-overflow")
  );
  if (hasViolation) {
    cell.classList.add("invalid");
  }

  return cell;
}

export function render(
  container: HTMLElement,
  state: GameState,
  puzzle: Puzzle,
  violations: Violation[],
  solved: boolean,
  options: RenderOptions = {}
): void {
  const existingTents = new Set<string>();
  const oldWrapper = container.querySelector(".board-frame");
  if (oldWrapper) {
    oldWrapper.querySelectorAll(".cell.tent").forEach((cell) => {
      existingTents.add(`${cell.getAttribute("data-row")},${cell.getAttribute("data-col")}`);
    });
  }

  container.innerHTML = "";

  const frame = document.createElement("div");
  frame.classList.add("board-frame");
  if (solved) frame.classList.add("solved");
  frame.setAttribute("role", "region");
  frame.setAttribute("aria-label", "露营谜题棋盘");

  const grass = document.createElement("div");
  grass.classList.add("board-grass");
  grass.setAttribute("role", "grid");

  // 左上角空白角
  const corner = document.createElement("div");
  corner.classList.add("corner");
  grass.appendChild(corner);

  // 列提示
  for (let c = 0; c < state.size; c++) {
    const hint = document.createElement("div");
    hint.classList.add("hint", "col-hint");
    const current = countColTents(state, c);
    const target = puzzle.colTargets[c];
    hint.textContent = `${current}/${target}`;
    if (current > target) hint.classList.add("overflow");
    else if (current === target) hint.classList.add("complete");
    grass.appendChild(hint);
  }

  for (let r = 0; r < state.size; r++) {
    // 行提示
    const rowHint = document.createElement("div");
    rowHint.classList.add("hint", "row-hint");
    const current = countRowTents(state, r);
    const target = puzzle.rowTargets[r];
    rowHint.textContent = `${current}/${target}`;
    if (current > target) rowHint.classList.add("overflow");
    else if (current === target) rowHint.classList.add("complete");
    grass.appendChild(rowHint);

    for (let c = 0; c < state.size; c++) {
      const isNewTent = state.tents[r][c] && !existingTents.has(`${r},${c}`);
      const cell = createCell(state, r, c, violations, isNewTent);
      if (!state.trees[r][c] && options.onCellClick) {
        cell.addEventListener("click", () => {
          options.onCellClick!({ row: r, col: c });
        });
      }
      grass.appendChild(cell);
    }
  }

  frame.appendChild(grass);
  container.appendChild(frame);
}

/** 更新题号徽章（如「中级 · int-0007」）；元素带 aria-live，变更会被朗读 */
export function renderPuzzleBadge(text: string): void {
  const badge = document.getElementById("puzzle-badge");
  if (badge) badge.textContent = text;
}

/** 胜利卡片的成绩摘要（仅 eligible 且上榜的局展示） */
export interface WinSummary {
  clicks: number;
  durationMs: number;
  /** 时长榜名次（1-based）；未上榜为 null */
  timeRank: number | null;
  /** 点击榜名次（1-based）；未上榜为 null */
  clicksRank: number | null;
}

export interface WinOptions {
  onNext?: () => void;
  summary?: WinSummary;
  onLeaderboard?: () => void;
}

export function showWinMessage(container: HTMLElement, options: WinOptions = {}): void {
  // 已显示则直接返回：onChange 在 solved 状态下每次渲染都会调用，避免重复挂监听
  if (container.querySelector(".win-card")) return;
  const message = document.createElement("div");
  message.classList.add("win-card");
  const text = document.createElement("span");
  text.textContent = "🎉 恭喜完成！所有帐篷都安顿好了。";
  message.appendChild(text);
  if (options.summary) {
    const { clicks, durationMs, timeRank, clicksRank } = options.summary;
    const stats = document.createElement("div");
    stats.classList.add("win-stats");
    stats.textContent = `用时 ${formatDuration(durationMs)} · 点击 ${clicks} 次`;
    message.appendChild(stats);
    if (timeRank !== null || clicksRank !== null) {
      const rank = document.createElement("div");
      rank.classList.add("win-rank");
      const parts: string[] = [];
      if (timeRank !== null) parts.push(`时长榜第 ${timeRank} 名`);
      if (clicksRank !== null) parts.push(`点击榜第 ${clicksRank} 名`);
      rank.textContent = `🏆 ${parts.join(" · ")}`;
      if (timeRank === 1 || clicksRank === 1) {
        const record = document.createElement("span");
        record.classList.add("win-record");
        record.textContent = "新纪录！";
        rank.appendChild(record);
      }
      message.appendChild(rank);
    }
  }
  const actions = document.createElement("div");
  actions.classList.add("win-actions");
  if (options.onLeaderboard) {
    const lb = document.createElement("button");
    lb.type = "button";
    lb.classList.add("win-next");
    lb.textContent = "排行榜";
    lb.addEventListener("click", options.onLeaderboard);
    actions.appendChild(lb);
  }
  if (options.onNext) {
    const next = document.createElement("button");
    next.type = "button";
    next.classList.add("win-next");
    next.textContent = "下一题";
    next.addEventListener("click", options.onNext);
    actions.appendChild(next);
  }
  message.appendChild(actions);
  container.appendChild(message);
}

export function clearWinMessage(container: HTMLElement): void {
  const message = container.querySelector(".win-card");
  if (message) message.remove();
}

const RULES = [
  "每棵树都要匹配一顶帐篷。",
  "帐篷之间不能相邻（上下左右及斜对角都不行）。",
  "每一行、每一列放置的帐篷数量要达到边缘提示的目标数。",
];

let rulesKeydownHandler: ((e: KeyboardEvent) => void) | null = null;

function closeRulesModal(): void {
  if (rulesKeydownHandler) {
    document.removeEventListener("keydown", rulesKeydownHandler);
    rulesKeydownHandler = null;
  }
  document.querySelector(".rules-modal")?.remove();
}

export function showRulesModal(container: HTMLElement): void {
  closeRulesModal();

  const overlay = document.createElement("div");
  overlay.classList.add("rules-modal");
  overlay.setAttribute("role", "presentation");

  const card = document.createElement("div");
  card.classList.add("rules-card");
  card.setAttribute("role", "dialog");
  card.setAttribute("aria-modal", "true");
  card.setAttribute("aria-label", "游戏规则");

  const title = document.createElement("h2");
  title.textContent = "🏕️ 游戏规则";
  card.appendChild(title);

  const list = document.createElement("ol");
  for (const rule of RULES) {
    const item = document.createElement("li");
    item.textContent = rule;
    list.appendChild(item);
  }
  card.appendChild(list);

  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.classList.add("rules-close");
  closeButton.textContent = "关闭";
  closeButton.addEventListener("click", closeRulesModal);
  card.appendChild(closeButton);

  overlay.appendChild(card);
  container.appendChild(overlay);

  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeRulesModal();
  });

  rulesKeydownHandler = (e: KeyboardEvent) => {
    if (e.key === "Escape") closeRulesModal();
  };
  document.addEventListener("keydown", rulesKeydownHandler);
}
