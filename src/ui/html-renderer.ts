import { GameState, Puzzle, Position, Violation } from "../core/index.js";
import { countRowTents, countColTents } from "../core/board.js";

export interface RenderOptions {
  onCellClick?: (pos: Position) => void;
}

function createCell(
  state: GameState,
  row: number,
  col: number,
  violations: Violation[]
): HTMLElement {
  const cell = document.createElement("button");
  cell.classList.add("cell");
  cell.dataset.row = String(row);
  cell.dataset.col = String(col);

  if (state.trees[row][col]) {
    cell.classList.add("tree");
    cell.textContent = "🌲";
    cell.disabled = true;
    cell.setAttribute("aria-label", `树桩 ${row + 1}, ${col + 1}`);
  } else if (state.tents[row][col]) {
    cell.classList.add("tent");
    cell.textContent = "⛺";
    cell.setAttribute("aria-label", `帐篷 ${row + 1}, ${col + 1}`);
  } else {
    cell.textContent = "";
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
  options: RenderOptions = {}
): void {
  container.innerHTML = "";

  const wrapper = document.createElement("div");
  wrapper.classList.add("board-wrapper");
  wrapper.setAttribute("role", "grid");
  wrapper.setAttribute("aria-label", "露营谜题棋盘");

  // 左上角空白角
  const corner = document.createElement("div");
  corner.classList.add("corner");
  wrapper.appendChild(corner);

  // 列提示
  for (let c = 0; c < state.size; c++) {
    const hint = document.createElement("div");
    hint.classList.add("hint", "col-hint");
    const current = countColTents(state, c);
    const target = puzzle.colTargets[c];
    hint.textContent = `${current}/${target}`;
    if (current === target) hint.classList.add("complete");
    wrapper.appendChild(hint);
  }

  for (let r = 0; r < state.size; r++) {
    // 行提示
    const rowHint = document.createElement("div");
    rowHint.classList.add("hint", "row-hint");
    const current = countRowTents(state, r);
    const target = puzzle.rowTargets[r];
    rowHint.textContent = `${current}/${target}`;
    if (current === target) rowHint.classList.add("complete");
    wrapper.appendChild(rowHint);

    for (let c = 0; c < state.size; c++) {
      const cell = createCell(state, r, c, violations);
      if (!state.trees[r][c] && options.onCellClick) {
        cell.addEventListener("click", () => {
          options.onCellClick!({ row: r, col: c });
        });
      }
      wrapper.appendChild(cell);
    }
  }

  container.appendChild(wrapper);
}

export function showWinMessage(container: HTMLElement): void {
  let message = container.querySelector("#win-message") as HTMLElement | null;
  if (!message) {
    message = document.createElement("div");
    message.id = "win-message";
    container.appendChild(message);
  }
  message.textContent = "🎉 恭喜完成！所有帐篷都安顿好了。";
}

export function clearWinMessage(container: HTMLElement): void {
  const message = container.querySelector("#win-message");
  if (message) message.remove();
}
