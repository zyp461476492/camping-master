import {
  loadPlayer,
  loadScorePuzzles,
  loadScoresFor,
  renamePlayer,
} from "../leaderboard/store.js";
import { formatDuration, sortByClicks, sortByTime } from "../leaderboard/rank.js";
import { RoundStats, ScoreEntry } from "../leaderboard/types.js";

const LEVEL_ORDER: Record<string, number> = { beg: 0, int: 1, adv: 2 };
const LEVEL_LABELS: Record<string, string> = { beg: "初级", int: "中级", adv: "高级" };

type Tab = "time" | "clicks";

/** 统计条 HUD：⏱ 用时 · 👆 点击数（每秒/每次点击后刷新） */
export function renderStatsBar(stats: RoundStats): void {
  const el = document.getElementById("stats-bar");
  if (!el) return;
  const elapsed =
    stats.startedAt === null ? 0 : (stats.endedAt ?? Date.now()) - stats.startedAt;
  el.textContent = `⏱ ${formatDuration(elapsed)} · 👆 ${stats.clicks}`;
}

/* ---------------- 命名 / 改名模态 ---------------- */

let nameKeydownHandler: ((e: KeyboardEvent) => void) | null = null;

function cleanupNameModal(): void {
  if (nameKeydownHandler) {
    document.removeEventListener("keydown", nameKeydownHandler);
    nameKeydownHandler = null;
  }
  document.querySelector(".name-modal")?.remove();
}

export interface NameModalOptions {
  title?: string;
  initialValue?: string;
  confirmLabel?: string;
  /** 关闭（遮罩/Esc/取消）时回调；未提供则不可通过遮罩/Esc 关闭 */
  onCancel?: () => void;
  onConfirm: (name: string) => void;
}

/** 命名/改名输入模态：1–12 字符，去首尾空白，空名/超长内联报错不可提交 */
export function showNameModal(options: NameModalOptions): void {
  cleanupNameModal();

  const overlay = document.createElement("div");
  overlay.classList.add("rules-modal", "name-modal");
  overlay.setAttribute("role", "presentation");

  const card = document.createElement("div");
  card.classList.add("rules-card", "name-card");
  card.setAttribute("role", "dialog");
  card.setAttribute("aria-modal", "true");
  card.setAttribute("aria-label", options.title ?? "输入名字");

  const title = document.createElement("h2");
  title.textContent = options.title ?? "🏕️ 留个名字，上排行榜吧！";
  card.appendChild(title);

  const input = document.createElement("input");
  input.type = "text";
  input.maxLength = 12;
  input.placeholder = "名字（1–12 个字符）";
  input.value = options.initialValue ?? "";
  input.setAttribute("aria-label", "名字");
  card.appendChild(input);

  const error = document.createElement("p");
  error.classList.add("name-error");
  error.hidden = true;
  card.appendChild(error);

  const actions = document.createElement("div");
  actions.classList.add("name-actions");
  if (options.onCancel) {
    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.classList.add("name-btn");
    cancel.textContent = "取消";
    cancel.addEventListener("click", () => {
      cleanupNameModal();
      options.onCancel?.();
    });
    actions.appendChild(cancel);
  }
  const confirm = document.createElement("button");
  confirm.type = "button";
  confirm.classList.add("rules-close", "name-btn");
  confirm.textContent = options.confirmLabel ?? "确定";
  actions.appendChild(confirm);
  card.appendChild(actions);

  function submit(): void {
    const name = input.value.trim();
    if (name.length < 1) {
      error.textContent = "名字不能为空";
      error.hidden = false;
      input.focus();
      return;
    }
    if (name.length > 12) {
      error.textContent = "名字最长 12 个字符";
      error.hidden = false;
      input.focus();
      return;
    }
    cleanupNameModal();
    options.onConfirm(name);
  }

  confirm.addEventListener("click", submit);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    }
  });

  if (options.onCancel) {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) {
        cleanupNameModal();
        options.onCancel?.();
      }
    });
    nameKeydownHandler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        cleanupNameModal();
        options.onCancel?.();
      }
    };
    document.addEventListener("keydown", nameKeydownHandler);
  }

  overlay.appendChild(card);
  document.getElementById("app")?.appendChild(overlay);
  input.focus();
}

/* ---------------- 排行榜模态 ---------------- */

let lbKeydownHandler: ((e: KeyboardEvent) => void) | null = null;

function closeLeaderboardModal(): void {
  if (lbKeydownHandler) {
    document.removeEventListener("keydown", lbKeydownHandler);
    lbKeydownHandler = null;
  }
  document.querySelector(".lb-modal")?.remove();
}

function puzzleLabel(id: string): string {
  const prefix = id.split("-")[0];
  return `${LEVEL_LABELS[prefix] ?? ""} · ${id}`.trim().replace(/^· /, "");
}

function sortPuzzleIds(ids: string[]): string[] {
  return [...ids].sort((a, b) => {
    const oa = LEVEL_ORDER[a.split("-")[0]] ?? 99;
    const ob = LEVEL_ORDER[b.split("-")[0]] ?? 99;
    if (oa !== ob) return oa - ob;
    return a.localeCompare(b);
  });
}

function formatDate(ts: number): string {
  const d = new Date(ts);
  return `${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export interface LeaderboardModalOptions {
  /** 默认展示的题目 */
  puzzleId: string;
  /** 本次刚完成的成绩（用于「←本次」标记） */
  highlight?: { entry: ScoreEntry } | null;
}

/** 排行榜模态：题目下拉 + 双 Tab + 当前玩家高亮 + 本次标记 + 空态 + 改名 */
export function showLeaderboardModal(options: LeaderboardModalOptions): void {
  closeLeaderboardModal();

  const currentPlayer = loadPlayer();
  const allIds = loadScorePuzzles();
  const puzzleIds = sortPuzzleIds(
    allIds.includes(options.puzzleId)
      ? allIds
      : [options.puzzleId, ...allIds]
  );
  let selectedPuzzle = options.puzzleId;
  let selectedTab: Tab = "time";

  const overlay = document.createElement("div");
  overlay.classList.add("lb-modal");
  overlay.setAttribute("role", "presentation");

  const card = document.createElement("div");
  card.classList.add("rules-card", "lb-card");
  card.setAttribute("role", "dialog");
  card.setAttribute("aria-modal", "true");
  card.setAttribute("aria-label", "排行榜");

  /* 头部：标题 + 改名 + 关闭 */
  const head = document.createElement("div");
  head.classList.add("lb-head");
  const title = document.createElement("h2");
  title.textContent = "🏆 排行榜";
  head.appendChild(title);
  const headActions = document.createElement("div");
  headActions.classList.add("lb-head-actions");
  if (currentPlayer) {
    const rename = document.createElement("button");
    rename.type = "button";
    rename.classList.add("lb-rename");
    rename.textContent = "改名";
    rename.addEventListener("click", () => {
      showNameModal({
        title: "✏️ 修改名字",
        initialValue: currentPlayer.name,
        confirmLabel: "确定",
        onCancel: () => {}, // 排行榜弹窗保持打开
        onConfirm: (name) => {
          renamePlayer(currentPlayer.name, name);
          showLeaderboardModal(options);
        },
      });
    });
    headActions.appendChild(rename);
  }
  const close = document.createElement("button");
  close.type = "button";
  close.classList.add("lb-close");
  close.setAttribute("aria-label", "关闭排行榜");
  close.textContent = "×";
  close.addEventListener("click", closeLeaderboardModal);
  headActions.appendChild(close);
  head.appendChild(headActions);
  card.appendChild(head);

  /* 题目下拉 */
  const select = document.createElement("select");
  select.classList.add("lb-select");
  select.setAttribute("aria-label", "选择题目");
  for (const id of puzzleIds) {
    const option = document.createElement("option");
    option.value = id;
    option.textContent = puzzleLabel(id);
    if (id === options.puzzleId) option.selected = true;
    select.appendChild(option);
  }
  select.addEventListener("change", () => {
    selectedPuzzle = select.value;
    renderList();
  });
  card.appendChild(select);

  /* Tab 切换 */
  const tabs = document.createElement("div");
  tabs.classList.add("lb-tabs");
  tabs.setAttribute("role", "tablist");
  const tabButtons: Record<Tab, HTMLButtonElement> = {
    time: document.createElement("button"),
    clicks: document.createElement("button"),
  };
  tabButtons.time.type = "button";
  tabButtons.time.textContent = "最快时长";
  tabButtons.clicks.type = "button";
  tabButtons.clicks.textContent = "最少点击";
  tabButtons.time.setAttribute("role", "tab");
  tabButtons.clicks.setAttribute("role", "tab");
  for (const tab of ["time", "clicks"] as Tab[]) {
    const btn = tabButtons[tab];
    btn.dataset.tab = tab;
    btn.addEventListener("click", () => {
      selectedTab = tab;
      for (const other of ["time", "clicks"] as Tab[]) {
        tabButtons[other].classList.toggle("active", other === tab);
        tabButtons[other].setAttribute("aria-selected", String(other === tab));
      }
      renderList();
    });
    tabs.appendChild(btn);
  }
  card.appendChild(tabs);

  /* 榜单列表 */
  const list = document.createElement("ol");
  list.classList.add("lb-list");
  card.appendChild(list);

  const empty = document.createElement("p");
  empty.classList.add("lb-empty");
  empty.textContent = "还没有记录，快来争当第一！";
  empty.hidden = true;
  card.appendChild(empty);

  function renderList(): void {
    list.innerHTML = "";
    const entries =
      selectedTab === "time"
        ? sortByTime(loadScoresFor(selectedPuzzle))
        : sortByClicks(loadScoresFor(selectedPuzzle));
    if (entries.length === 0) {
      empty.hidden = false;
      list.hidden = true;
      return;
    }
    empty.hidden = true;
    list.hidden = false;
    entries.forEach((entry, index) => {
      const li = document.createElement("li");
      li.classList.add("lb-row");
      if (currentPlayer && entry.name === currentPlayer.name) {
        li.classList.add("self");
      }
      const isNew =
        options.highlight !== null &&
        options.highlight !== undefined &&
        entry.completedAt === options.highlight.entry.completedAt &&
        entry.clicks === options.highlight.entry.clicks &&
        entry.durationMs === options.highlight.entry.durationMs;
      if (isNew) li.classList.add("new");

      const rank = document.createElement("span");
      rank.classList.add("lb-rank");
      rank.textContent = String(index + 1);
      const name = document.createElement("span");
      name.classList.add("lb-name");
      name.textContent = entry.name;
      const value = document.createElement("span");
      value.classList.add("lb-value");
      value.textContent =
        selectedTab === "time" ? formatDuration(entry.durationMs) : `${entry.clicks} 次`;
      const date = document.createElement("span");
      date.classList.add("lb-date");
      date.textContent = formatDate(entry.completedAt);

      li.append(rank, name, value, date);
      if (isNew) {
        const flag = document.createElement("span");
        flag.classList.add("lb-flag");
        flag.textContent = "←本次";
        li.appendChild(flag);
      }
      list.appendChild(li);
    });
  }
  renderList();

  /* 关闭方式：关闭按钮 / 点击遮罩 / Esc */
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeLeaderboardModal();
  });
  lbKeydownHandler = (e: KeyboardEvent) => {
    if (e.key === "Escape") closeLeaderboardModal();
  };
  document.addEventListener("keydown", lbKeydownHandler);

  overlay.appendChild(card);
  document.getElementById("app")?.appendChild(overlay);
}
