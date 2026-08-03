import { GameState, Position, Puzzle, Violation } from "../core/index.js";
import { toggleTent } from "../core/game.js";
import { findViolations, isSolved } from "../core/validator.js";
import { BankPuzzle } from "../puzzles/index.js";
import { RoundStats } from "../leaderboard/types.js";

export type RenderFn = (
  state: GameState,
  puzzle: Puzzle,
  violations: Violation[],
  solved: boolean
) => void;

export interface GameController {
  state: GameState;
  puzzle: BankPuzzle;
  stats: RoundStats;
  onChange: RenderFn;
}

export function createClickHandler(controller: GameController): (pos: Position) => void {
  return (pos: Position) => {
    if (controller.state.trees[pos.row][pos.col]) return;
    controller.state = toggleTent(controller.state, pos);
    // 有效点击：实际发生放置/移除帐篷；首次点击同时作为计时起点
    controller.stats.clicks += 1;
    if (controller.stats.startedAt === null) {
      controller.stats.startedAt = Date.now();
    }
    refresh(controller);
  };
}

export function refresh(controller: GameController): void {
  const violations = findViolations(controller.state, controller.puzzle);
  const solved = isSolved(controller.state, controller.puzzle);
  controller.onChange(controller.state, controller.puzzle, violations, solved);
}
