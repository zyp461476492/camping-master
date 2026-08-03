import { generatePuzzle } from "../core/generator.js";
import { createGameState, applySolution } from "../core/game.js";
import { GameState, Puzzle, Violation } from "../core/index.js";
import { render, showWinMessage, clearWinMessage, showRulesModal } from "./html-renderer.js";
import { createClickHandler, GameController, refresh } from "./event-handler.js";

let currentController: GameController | null = null;

function startGame(): void {
  const puzzle = generatePuzzle({ size: 6, treeCount: 8 });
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
        showWinMessage(gameContainer);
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
  refresh(controller);
}

function init(): void {
  startGame();

  const newGameButton = document.getElementById("new-game") as HTMLButtonElement | null;
  newGameButton?.addEventListener("click", startGame);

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
