import { createGameState, applySolution } from "../core/game.js";
import { GameState, Puzzle, Violation } from "../core/index.js";
import { randomPuzzle, Difficulty } from "../puzzles/index.js";
import {
  render,
  showWinMessage,
  clearWinMessage,
  showRulesModal,
  renderPuzzleBadge,
} from "./html-renderer.js";
import { createClickHandler, GameController, refresh } from "./event-handler.js";

const LEVEL_LABELS: Record<Difficulty, string> = {
  beginner: "初级",
  intermediate: "中级",
  advanced: "高级",
};

let currentController: GameController | null = null;
let currentDifficulty: Difficulty = "beginner";
let currentPuzzleId: string | undefined;

function updateLevelPicker(difficulty: Difficulty): void {
  document.querySelectorAll<HTMLButtonElement>("#level-picker button").forEach((btn) => {
    const active = btn.dataset.level === difficulty;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
}

function startGame(difficulty: Difficulty, excludeId?: string): void {
  const puzzle = randomPuzzle(difficulty, excludeId);
  currentDifficulty = difficulty;
  currentPuzzleId = puzzle.id;
  const state = createGameState(puzzle);

  const gameContainer = document.getElementById("game") as HTMLElement;
  clearWinMessage(gameContainer);

  const showAnswerButton = document.getElementById("show-answer") as HTMLButtonElement | null;

  const controller: GameController = {
    state,
    puzzle,
    onChange: (s: GameState, p: Puzzle, violations: Violation[], solved: boolean) => {
      render(gameContainer, s, p, violations, solved, {
        onCellClick: clickHandler,
      });
      if (solved) {
        // 「下一题」复用换一题路径：同档抽题并排除当前 id
        showWinMessage(gameContainer, () => startGame(currentDifficulty, currentPuzzleId));
      } else {
        clearWinMessage(gameContainer);
      }
      if (showAnswerButton) {
        showAnswerButton.disabled = solved;
      }
    },
  };
  currentController = controller;

  const clickHandler = createClickHandler(controller);
  renderPuzzleBadge(`${LEVEL_LABELS[difficulty]} · ${puzzle.id}`);
  updateLevelPicker(difficulty);
  refresh(controller);
}

function init(): void {
  startGame(currentDifficulty);

  document.querySelectorAll<HTMLButtonElement>("#level-picker button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const level = btn.dataset.level as Difficulty;
      // 同档连击视为换一题（排除当前 id）；跨档切换不过滤
      startGame(level, level === currentDifficulty ? currentPuzzleId : undefined);
    });
  });

  const newGameButton = document.getElementById("new-game") as HTMLButtonElement | null;
  newGameButton?.addEventListener("click", () => startGame(currentDifficulty, currentPuzzleId));

  const rulesButton = document.getElementById("rules") as HTMLButtonElement | null;
  rulesButton?.addEventListener("click", () => {
    const app = document.getElementById("app");
    if (app) showRulesModal(app);
  });

  const showAnswerButton = document.getElementById("show-answer") as HTMLButtonElement | null;
  showAnswerButton?.addEventListener("click", () => {
    if (!currentController) return;
    currentController.state = applySolution(
      currentController.state,
      currentController.puzzle
    );
    refresh(currentController);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
