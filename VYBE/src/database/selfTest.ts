//https://chatgpt.com/g/g-p-6aeca1fb11c481919f6f19c02e8d75bc/shared/c/6b0ef5aa-5a9c-83ea-8ea6-e31cc98f254a?owner_user_id=user-lOkMZ1kJ0ZjFtJY2NevTP7Ft

/**
 * Development-only self-test for the VYBE database (songs, history, searches).
 * Runs against a separate throwaway database file, so the real vybe.db is never touched.
 * Results are printed to the console (Metro terminal on iPad, browser DevTools on web).
 * Playlists are intentionally not tested here.
 */

import {
  deleteDatabaseAsync,
  openDatabaseAsync,
  type SQLiteDatabase,
} from "expo-sqlite";
import type { NewSong } from "../types/music";
import { initDb } from "./database";
import {
  clearHistory,
  fetchHistory,
  fetchRecentlyPlayed,
  insertHistory,
  recordPlay,
} from "./history";
import {
  clearSearches,
  deleteSearch,
  fetchRecentSearches,
  insertSearch,
} from "./searches";
import {
  deleteSong,
  fetchSongById,
  fetchSongByProviderId,
  insertSong,
  updateSong,
  upsertSong,
} from "./songs";

const TEST_DB_NAME = "vybe-selftest.db";

const songA: NewSong = {
  title: "Test Song A",
  artist: "Tester",
  album: "Test Album",
  artworkUrl: "",
  duration: 30,
  provider: "itunes",
  providerId: "selftest-a",
  audioUrl: null,
};
const songB: NewSong = {
  ...songA,
  title: "Test Song B",
  providerId: "selftest-b",
};

type Result = { name: string; passed: boolean; detail?: string };

const expectThrows = async (fn: () => Promise<unknown>): Promise<boolean> => {
  try {
    await fn();
    return false;
  } catch {
    return true;
  }
};

const count = async (db: SQLiteDatabase, table: string): Promise<number> =>
  (await db.getFirstAsync<{ n: number }>(`SELECT COUNT(*) AS n FROM ${table};`))
    ?.n ?? -1;

export async function runDatabaseSelfTest(): Promise<Result[]> {
  const results: Result[] = [];
  const check = async (name: string, fn: () => Promise<boolean | string>) => {
    try {
      const outcome = await fn();
      results.push(
        outcome === true
          ? { name, passed: true }
          : { name, passed: false, detail: String(outcome) },
      );
    } catch (error) {
      results.push({
        name,
        passed: false,
        detail: error instanceof Error ? error.message : String(error),
      });
    }
  };

  // Start from a clean file in case a previous run was interrupted.
  await deleteDatabaseAsync(TEST_DB_NAME).catch(() => {});
  const db = await openDatabaseAsync(TEST_DB_NAME);

  try {
    await check("initDb runs without errors", async () => {
      await initDb(db);
      return true;
    });
    await check("initDb can run twice (app restart)", async () => {
      await initDb(db);
      return true;
    });

    await check("tables songs, history, searches exist", async () => {
      const rows = await db.getAllAsync<{ name: string }>(
        "SELECT name FROM sqlite_master WHERE type = 'table';",
      );
      const names = rows.map((r) => r.name);
      const missing = ["songs", "history", "searches"].filter(
        (t) => !names.includes(t),
      );
      return missing.length === 0 || `missing: ${missing.join(", ")}`;
    });

    await check(
      "foreign keys are enforced (PRAGMA foreign_keys = 1)",
      async () => {
        const row = await db.getFirstAsync<{ foreign_keys: number }>(
          "PRAGMA foreign_keys;",
        );
        return row?.foreign_keys === 1 || `foreign_keys = ${row?.foreign_keys}`;
      },
    );

    let idA = 0;
    await check("upsertSong inserts a new song", async () => {
      idA = await upsertSong(db, songA);
      return idA > 0 || `id = ${idA}`;
    });

    await check(
      "upsertSong on the same song returns the same ID (no duplicate)",
      async () => {
        const again = await upsertSong(db, {
          ...songA,
          title: "Test Song A (updated)",
        });
        const n = await count(db, "songs");
        return (
          (again === idA && n === 1) || `id ${again} vs ${idA}, rows = ${n}`
        );
      },
    );

    await check("upsertSong refreshes song details", async () => {
      const row = await fetchSongById(db, idA);
      return row?.title === "Test Song A (updated)" || `title = ${row?.title}`;
    });

    await check(
      "UNIQUE(provider, providerId): insertSong rejects a duplicate",
      async () => expectThrows(() => insertSong(db, songA)),
    );

    await check("CHECK constraint rejects an unknown provider", async () =>
      expectThrows(() =>
        db.runAsync(
          "INSERT INTO songs (title, artist, album, artworkUrl, duration, provider, providerId) VALUES ('x','x','x','x',1,'spotify','x');",
        ),
      ),
    );

    await check("validation rejects a song without a title", async () =>
      expectThrows(() => upsertSong(db, { ...songB, title: "  " })),
    );

    await check("fetchSongByProviderId finds the song", async () => {
      const row = await fetchSongByProviderId(db, "itunes", "selftest-a");
      return row?.id === idA || `got ${row?.id}`;
    });

    await check("updateSong changes a song", async () => {
      await updateSong(db, idA, { ...songA, artist: "Updated Artist" });
      return (await fetchSongById(db, idA))?.artist === "Updated Artist";
    });

    await check(
      "recordPlay saves history and reuses the song row",
      async () => {
        await recordPlay(db, songA);
        await recordPlay(db, songA);
        await recordPlay(db, songB);
        const songs = await count(db, "songs");
        const history = await count(db, "history");
        return (
          (songs === 2 && history === 3) ||
          `songs = ${songs}, history = ${history}`
        );
      },
    );

    await check(
      "fetchRecentlyPlayed: one row per song, newest first, with song details",
      async () => {
        const recent = await fetchRecentlyPlayed(db);
        const order = recent.map((s) => s.providerId).join(",");
        return (
          (order === "selftest-b,selftest-a" &&
            recent[0].title === "Test Song B") ||
          `order = ${order}`
        );
      },
    );

    await check(
      "fetchRecentlyPlayed: replaying a song moves it to the top",
      async () => {
        await recordPlay(db, songA);
        const order = (await fetchRecentlyPlayed(db))
          .map((s) => s.providerId)
          .join(",");
        return order === "selftest-a,selftest-b" || `order = ${order}`;
      },
    );

    await check("fetchHistory returns newest first", async () => {
      const rows = await fetchHistory(db);
      return (
        rows.every((r, i) => i === 0 || rows[i - 1].id > r.id) ||
        "order is wrong"
      );
    });

    await check(
      "FOREIGN KEY: history rejects a songId that does not exist",
      async () => expectThrows(() => insertHistory(db, 999999)),
    );

    await check("validation rejects an invalid songId", async () =>
      expectThrows(() => insertHistory(db, 0)),
    );

    await check(
      "ON DELETE CASCADE: deleting a song removes its history",
      async () => {
        await deleteSong(db, idA);
        const left = await db.getFirstAsync<{ n: number }>(
          "SELECT COUNT(*) AS n FROM history WHERE songId = ?;",
          idA,
        );
        return left?.n === 0 || `history rows left = ${left?.n}`;
      },
    );

    await check("clearHistory empties history", async () => {
      await clearHistory(db);
      return (await count(db, "history")) === 0;
    });

    await check("insertSearch rejects a blank search", async () =>
      expectThrows(() => insertSearch(db, "   ")),
    );

    await check(
      "insertSearch trims and replaces case-insensitive duplicates",
      async () => {
        await insertSearch(db, "drake");
        await insertSearch(db, "  Taylor Swift ");
        await insertSearch(db, "DRAKE");
        const recent = await fetchRecentSearches(db);
        const queries = recent.map((s) => s.query).join(",");
        return queries === "DRAKE,Taylor Swift" || `queries = ${queries}`;
      },
    );

    await check("fetchRecentSearches respects the limit", async () => {
      for (let i = 0; i < 5; i++) await insertSearch(db, `query ${i}`);
      const recent = await fetchRecentSearches(db, 3);
      return (
        (recent.length === 3 && recent[0].query === "query 4") ||
        `got ${recent.map((s) => s.query).join(",")}`
      );
    });

    await check("deleteSearch and clearSearches remove searches", async () => {
      const [first] = await fetchRecentSearches(db, 1);
      await deleteSearch(db, first.id);
      const afterDelete = await count(db, "searches");
      await clearSearches(db);
      return (
        (afterDelete === 6 && (await count(db, "searches")) === 0) ||
        `after delete = ${afterDelete}`
      );
    });
  } finally {
    await db.closeAsync().catch(() => {});
    await deleteDatabaseAsync(TEST_DB_NAME).catch(() => {});
  }

  const passed = results.filter((r) => r.passed).length;
  for (const r of results) {
    console.log(
      `[VYBE DB self-test] ${r.passed ? "PASS" : "FAIL"} - ${r.name}${r.detail ? ` (${r.detail})` : ""}`,
    );
  }
  console.log(`[VYBE DB self-test] ${passed}/${results.length} passed`);
  return results;
}
