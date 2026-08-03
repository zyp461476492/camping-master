import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  loadPlayer,
  loadScoresFor,
  renamePlayer,
  saveEntry,
  savePlayer,
} from "../../src/leaderboard/store.js";
import { MAX_ENTRIES_PER_PUZZLE } from "../../src/leaderboard/rank.js";
import type { ScoreEntry } from "../../src/leaderboard/types.js";

const PLAYER_KEY = "camping.player.v1";
const SCORES_KEY = "camping.scores.v1";

function entry(partial: Partial<ScoreEntry> = {}): ScoreEntry {
  return {
    name: "小明",
    clicks: 10,
    durationMs: 60_000,
    completedAt: 1_000,
    ...partial,
  };
}

function memoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => [...store.keys()][index] ?? null,
    removeItem: (key: string) => void store.delete(key),
    setItem: (key: string, value: string) => void store.set(key, String(value)),
  } as Storage;
}

let storage: Storage;

beforeEach(() => {
  storage = memoryStorage();
  vi.stubGlobal("localStorage", storage);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("player profile", () => {
  it("loadPlayer returns null before any name is saved", () => {
    expect(loadPlayer()).toBeNull();
  });

  it("savePlayer then loadPlayer round-trips the name", () => {
    expect(savePlayer(" 阿花 ")).toBe(true);
    const profile = loadPlayer();
    expect(profile).not.toBeNull();
    expect(profile!.name).toBe(" 阿花 ");
  });

  it("savePlayer keeps the original createdAt and bumps updatedAt", () => {
    savePlayer("小明");
    const first = loadPlayer()!;
    savePlayer("小新");
    const second = loadPlayer()!;
    expect(second.createdAt).toBe(first.createdAt);
    expect(second.updatedAt).toBeGreaterThanOrEqual(first.updatedAt);
  });

  it("treats corrupted player JSON as no player", () => {
    storage.setItem(PLAYER_KEY, "{not json");
    expect(loadPlayer()).toBeNull();
  });
});

describe("scores", () => {
  it("loadScoresFor returns an empty list for an unknown puzzle", () => {
    expect(loadScoresFor("beg-0001")).toEqual([]);
  });

  it("saveEntry then loadScoresFor round-trips the entry", () => {
    const e = entry({ completedAt: 42 });
    expect(saveEntry("beg-0001", e)).toBe(true);
    expect(loadScoresFor("beg-0001")).toEqual([e]);
  });

  it("keeps scores of different puzzles isolated", () => {
    saveEntry("beg-0001", entry({ completedAt: 1 }));
    saveEntry("beg-0002", entry({ completedAt: 2 }));
    expect(loadScoresFor("beg-0001")).toHaveLength(1);
    expect(loadScoresFor("beg-0002")).toHaveLength(1);
  });

  it("caps the number of entries per puzzle", () => {
    for (let i = 0; i < MAX_ENTRIES_PER_PUZZLE + 10; i++) {
      saveEntry("beg-0001", entry({ completedAt: i, clicks: i, durationMs: (i + 1) * 1_000 }));
    }
    expect(loadScoresFor("beg-0001").length).toBeLessThanOrEqual(MAX_ENTRIES_PER_PUZZLE);
  });

  it("treats corrupted scores JSON as empty", () => {
    storage.setItem(SCORES_KEY, "nope");
    expect(loadScoresFor("beg-0001")).toEqual([]);
    expect(saveEntry("beg-0001", entry())).toBe(true);
    expect(loadScoresFor("beg-0001")).toHaveLength(1);
  });
});

describe("write failure degrades silently", () => {
  it("saveEntry returns false when localStorage throws", () => {
    vi.stubGlobal(
      "localStorage",
      new Proxy(storage, {
        get(target, prop) {
          if (prop === "setItem") return () => { throw new Error("QuotaExceededError"); };
          return Reflect.get(target, prop);
        },
      })
    );
    expect(saveEntry("beg-0001", entry())).toBe(false);
  });

  it("savePlayer returns false when localStorage throws", () => {
    vi.stubGlobal(
      "localStorage",
      new Proxy(storage, {
        get(target, prop) {
          if (prop === "setItem") return () => { throw new Error("QuotaExceededError"); };
          return Reflect.get(target, prop);
        },
      })
    );
    expect(savePlayer("小明")).toBe(false);
  });
});

describe("renamePlayer", () => {
  it("updates the profile and all historical entries with the old name", () => {
    savePlayer("小明");
    saveEntry("beg-0001", entry({ name: "小明", completedAt: 1 }));
    saveEntry("beg-0001", entry({ name: "阿花", completedAt: 2 }));
    saveEntry("beg-0002", entry({ name: "小明", completedAt: 3 }));

    expect(renamePlayer("小明", "小新")).toBe(true);
    expect(loadPlayer()!.name).toBe("小新");
    const beg1 = loadScoresFor("beg-0001");
    expect(beg1.find((e) => e.completedAt === 1)!.name).toBe("小新");
    expect(beg1.find((e) => e.completedAt === 2)!.name).toBe("阿花");
    expect(loadScoresFor("beg-0002")[0].name).toBe("小新");
  });

  it("is a no-op when names are equal", () => {
    savePlayer("小明");
    saveEntry("beg-0001", entry({ name: "小明" }));
    expect(renamePlayer("小明", "小明")).toBe(true);
    expect(loadScoresFor("beg-0001")[0].name).toBe("小明");
  });
});
