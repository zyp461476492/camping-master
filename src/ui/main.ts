import { generatePuzzle } from "../core/generator.js";
import { createGameState } from "../core/game.js";
import { GameState, Puzzle, Violation } from "../core/index.js";
import { render, showWinMessage, clearWinMessage } from "./html-renderer.js";
import { createClickHandler, GameController, refresh } from "./event-handler.js";

function startGame(): void {
  const puzzle = generatePuzzle({ size: 6, treeCount: 8 });
  const state = createGameState(puzzle);

  const gameContainer = document.getElementById("game") as HTMLElement;
  clearWinMessage(gameContainer);

  const controller: GameController = {
    state,
    puzzle,
    onChange: (s: GameState, p: Puzzle, violations: Violation[], solved: boolean) => {
      render(gameContainer, s, p, violations, {
        onCellClick: clickHandler,
      });
      if (solved) {
        showWinMessage(gameContainer);
      } else {
        clearWinMessage(gameContainer);
      }
    },
  };

  const clickHandler = createClickHandler(controller);
  refresh(controller);
}

function init(): void {
  startGame();
  const newGameButton = document.getElementById("new-game") as HTMLButtonElement | null;
  newGameButton?.addEventListener("click", startGame);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
