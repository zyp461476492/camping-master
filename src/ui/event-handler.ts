import { GameState, Position, Puzzle, Violation } from "../core/index.js";
import { toggleTent } from "../core/game.js";
import { findViolations, isSolved } from "../core/validator.js";

export type RenderFn = (
  state: GameState,
  puzzle: Puzzle,
  violations: Violation[],
  solved: boolean
) => void;

export interface GameController {
  state: GameState;
  puzzle: Puzzle;
  onChange: RenderFn;
}

export function createClickHandler(controller: GameController): (pos: Position) => void {
  return (pos: Position) => {
    if (controller.state.trees[pos.row][pos.col]) return;
    controller.state = toggleTent(controller.state, pos);
    refresh(controller);
  };
}

export function refresh(controller: GameController): void {
  const violations = findViolations(controller.state, controller.puzzle);
  const solved = isSolved(controller.state, controller.puzzle);
  controller.onChange(controller.state, controller.puzzle, violations, solved);
}
