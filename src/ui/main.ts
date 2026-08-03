import { createGameState, applySolution } from "../core/game.js";
import { GameState, Puzzle, Violation } from "../core/index.js";
import { randomPuzzle, Difficulty } from "../puzzles/index.js";
import {
  render,
  showWinMessage,
  clearWinMessage,
  showRulesModal,
  renderPuzzleBadge,
  WinSummary,
} from "./html-renderer.js";
import { createClickHandler, GameController, refresh } from "./event-handler.js";
import { createRoundStats, ScoreEntry } from "../leaderboard/types.js";
import { loadPlayer, loadScoresFor, saveEntry, savePlayer } from "../leaderboard/store.js";
import { rankByClicks, rankByTime } from "../leaderboard/rank.js";
import {
  renderStatsBar,
  showLeaderboardModal,
  showNameModal,
} from "./leaderboard-view.js";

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

/** 结算成绩：写入排行榜并计算双榜名次 */
function buildSummary(puzzleId: string, entry: ScoreEntry): WinSummary {
  const entries = loadScoresFor(puzzleId);
  return {
    clicks: entry.clicks,
    durationMs: entry.durationMs,
    timeRank: rankByTime(entries, entry),
    clicksRank: rankByClicks(entries, entry),
  };
}

/** 完成结算：未上榜的局显示普通卡片；有名字直接入榜；首次需先命名 */
function handleSolve(controller: GameController): void {
  const stats = controller.stats;
  if (stats.recorded) return;
  stats.recorded = true;
  stats.endedAt = Date.now();
  renderStatsBar(stats);

  const gameContainer = document.getElementById("game") as HTMLElement;
  const onNext = () => startGame(currentDifficulty, currentPuzzleId);
  const showPlain = () => showWinMessage(gameContainer, { onNext });

  if (!stats.eligible || stats.startedAt === null) {
    showPlain();
    return;
  }

  const entry: ScoreEntry = {
    name: "",
    clicks: stats.clicks,
    durationMs: stats.endedAt - stats.startedAt,
    completedAt: stats.endedAt,
  };
  const player = loadPlayer();
  if (player) {
    entry.name = player.name;
    saveEntry(controller.puzzle.id, entry);
    showWinMessage(gameContainer, {
      onNext,
      summary: buildSummary(controller.puzzle.id, entry),
      onLeaderboard: () =>
        showLeaderboardModal({ puzzleId: controller.puzzle.id, highlight: { entry } }),
    });
    return;
  }

  showNameModal({
    onCancel: showPlain,
    onConfirm: (name) => {
      entry.name = name;
      savePlayer(name);
      saveEntry(controller.puzzle.id, entry);
      showWinMessage(gameContainer, {
        onNext,
        summary: buildSummary(controller.puzzle.id, entry),
        onLeaderboard: () =>
          showLeaderboardModal({ puzzleId: controller.puzzle.id, highlight: { entry } }),
      });
    },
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
    stats: createRoundStats(),
    onChange: (s: GameState, p: Puzzle, violations: Violation[], solved: boolean) => {
      render(gameContainer, s, p, violations, solved, {
        onCellClick: clickHandler,
      });
      renderStatsBar(controller.stats);
      if (solved) {
        handleSolve(controller);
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

  // 统计条每秒刷新（计时进行中时）
  setInterval(() => {
    if (currentController) renderStatsBar(currentController.stats);
  }, 1000);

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
    // 使用答案的对局不具备上榜资格
    currentController.stats.eligible = false;
    currentController.state = applySolution(
      currentController.state,
      currentController.puzzle
    );
    refresh(currentController);
  });

  const leaderboardButton = document.getElementById("leaderboard") as HTMLButtonElement | null;
  leaderboardButton?.addEventListener("click", () => {
    if (!currentController) return;
    showLeaderboardModal({ puzzleId: currentController.puzzle.id, highlight: null });
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
