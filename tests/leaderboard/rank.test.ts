import { describe, expect, it } from "vitest";
import {
  MAX_ENTRIES_PER_PUZZLE,
  TOP_N,
  formatDuration,
  insertEntry,
  rankByClicks,
  rankByTime,
  sortByClicks,
  sortByTime,
} from "../../src/leaderboard/rank.js";
import type { ScoreEntry } from "../../src/leaderboard/types.js";

function entry(partial: Partial<ScoreEntry>): ScoreEntry {
  return {
    name: "玩家",
    clicks: 10,
    durationMs: 60_000,
    completedAt: 1_000,
    ...partial,
  };
}

const F = "A";
const S = "B";

describe("sortByTime / sortByClicks", () => {
  it("sorts by durationMs ascending", () => {
    const list = [
      entry({ durationMs: 5_000, name: S }),
      entry({ durationMs: 1_000, name: F }),
      entry({ durationMs: 3_000, name: F }),
    ];
    expect(sortByTime(list).map((e) => e.durationMs)).toEqual([1_000, 3_000, 5_000]);
  });

  it("sorts by clicks ascending", () => {
    const list = [
      entry({ clicks: 5, name: S }),
      entry({ clicks: 1, name: F }),
      entry({ clicks: 3, name: F }),
    ];
    expect(sortByClicks(list).map((e) => e.clicks)).toEqual([1, 3, 5]);
  });

  it("breaks ties by earlier completedAt", () => {
    const list = [
      entry({ durationMs: 5_000, completedAt: 100 }),
      entry({ durationMs: 5_000, completedAt: 50 }),
      entry({ durationMs: 5_000, completedAt: 200 }),
    ];
    expect(sortByTime(list).map((e) => e.completedAt)).toEqual([50, 100, 200]);
  });

  it("does not mutate the input list", () => {
    const list = [
      entry({ durationMs: 5_000 }),
      entry({ durationMs: 1_000 }),
    ];
    const snapshot = [...list];
    sortByTime(list);
    sortByClicks(list);
    expect(list).toEqual(snapshot);
  });
});

describe("insertEntry", () => {
  it("appends when under the cap", () => {
    const list = [entry({ completedAt: 1 })];
    const next = insertEntry(list, entry({ completedAt: 2 }));
    expect(next).toHaveLength(2);
  });

  it("keeps at most MAX_ENTRIES_PER_PUZZLE entries", () => {
    let list: ScoreEntry[] = [];
    for (let i = 0; i < MAX_ENTRIES_PER_PUZZLE + 10; i++) {
      list = insertEntry(list, entry({ completedAt: i, clicks: i, durationMs: (i + 1) * 1_000 }));
    }
    expect(list.length).toBeLessThanOrEqual(MAX_ENTRIES_PER_PUZZLE);
  });

  it("keeps the union of the top TOP_N by time and top TOP_N by clicks", () => {
    // 前 10 条：时长极佳（进时长榜）但点击极差（进不了点击榜）
    const fewClicks = Array.from({ length: TOP_N }, (_, i) =>
      entry({ completedAt: i, clicks: i + 100, durationMs: 100 * (i + 1) })
    );
    // 后 10 条：点击极佳（进点击榜）但时长极差（进不了时长榜）
    const fast = Array.from({ length: TOP_N }, (_, i) =>
      entry({ completedAt: 1_000 + i, clicks: i + 1, durationMs: 500_000 + i * 1_000 })
    );
    const list = insertEntry(
      [...fewClicks, ...fast],
      entry({ completedAt: 999, clicks: 999, durationMs: 999_999 })
    );

    expect(list).toHaveLength(MAX_ENTRIES_PER_PUZZLE);
    // 时长 top10（fewClicks）全部保留
    expect(list.filter((e) => e.durationMs <= 1_000)).toHaveLength(TOP_N);
    // 点击 top10（fast）全部保留
    expect(list.filter((e) => e.clicks <= TOP_N)).toHaveLength(TOP_N);
    // 双榜都进不了的新成绩被裁剪
    expect(list.some((e) => e.completedAt === 999)).toBe(false);
  });
});

describe("rankByTime / rankByClicks", () => {
  const list = [
    entry({ completedAt: 1, clicks: 5, durationMs: 5_000, name: F }),
    entry({ completedAt: 2, clicks: 3, durationMs: 3_000, name: F }),
    entry({ completedAt: 3, clicks: 9, durationMs: 9_000, name: S }),
  ];

  it("returns the 1-based rank on the time board", () => {
    expect(rankByTime(list, entry({ completedAt: 2, clicks: 3, durationMs: 3_000 }))).toBe(1);
    expect(rankByTime(list, entry({ completedAt: 1, clicks: 5, durationMs: 5_000 }))).toBe(2);
    expect(rankByTime(list, entry({ completedAt: 3, clicks: 9, durationMs: 9_000 }))).toBe(3);
  });

  it("returns the 1-based rank on the clicks board", () => {
    expect(rankByClicks(list, entry({ completedAt: 2, clicks: 3, durationMs: 3_000 }))).toBe(1);
    expect(rankByClicks(list, entry({ completedAt: 1, clicks: 5, durationMs: 5_000 }))).toBe(2);
    expect(rankByClicks(list, entry({ completedAt: 3, clicks: 9, durationMs: 9_000 }))).toBe(3);
  });

  it("returns null when the entry is not on the board", () => {
    expect(rankByTime(list, entry({ completedAt: 99, clicks: 1, durationMs: 1_000 }))).toBeNull();
    expect(rankByClicks(list, entry({ completedAt: 99, clicks: 1, durationMs: 1_000 }))).toBeNull();
  });
});

describe("formatDuration", () => {
  it("formats as m:ss", () => {
    expect(formatDuration(0)).toBe("0:00");
    expect(formatDuration(499)).toBe("0:00");
    expect(formatDuration(5_000)).toBe("0:05");
    expect(formatDuration(65_000)).toBe("1:05");
    expect(formatDuration(754_000)).toBe("12:34");
  });

  it("clamps negative values to 0:00", () => {
    expect(formatDuration(-100)).toBe("0:00");
  });
});
