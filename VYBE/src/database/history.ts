//https://chatgpt.com/g/g-p-6aeca1fb11c481919f6f19c02e8d75bc/shared/c/6b0ef809-515c-83ea-bf1a-c7c52782ba3b?owner_user_id=user-lOkMZ1kJ0ZjFtJY2NevTP7Ft
/**
 * Contains functions for managing listening history in the database.
 * Handles recording, retrieving, and organizing previously played songs.
 */

import type { SQLiteDatabase } from "expo-sqlite";
import type { NewSong, Song } from "../types/music";
import { upsertSong } from "./songs";

// Defines the structure of a listening history entry
export interface History {
  id: number;
  songId: number;
  playedAt: string;
}

// A recently played song: the full song details plus when it was last played
export interface RecentlyPlayedSong extends Song {
  historyId: number;
  playedAt: string;
}

// Insert a listening history entry
export const insertHistory = async (
  db: SQLiteDatabase,
  songId: number,
): Promise<number> => {
  if (!Number.isInteger(songId) || songId <= 0) {
    throw new Error(`Invalid songId for history: ${songId}`);
  }

  const result = await db.runAsync(
    `INSERT INTO history (songId)
     VALUES (?);`,
    songId,
  );

  return result.lastInsertRowId;
};

// Record that a song was played: saves the song (or reuses its existing row) and adds a history entry.
// The player only has songs without a local ID, so this is the function the player should call.
// Not wrapped in a transaction on purpose: quick skips can start two recordings at once, and
// expo-sqlite transactions are not exclusive, so they would collide ("transaction within a transaction").
export const recordPlay = async (
  db: SQLiteDatabase,
  song: NewSong,
): Promise<number> => {
  const songId = await upsertSong(db, song);
  return insertHistory(db, songId);
};

// Retrieve all listening history entries (newest first; id breaks ties within the same second)
export const fetchHistory = async (db: SQLiteDatabase): Promise<History[]> => {
  return db.getAllAsync<History>(
    "SELECT * FROM history ORDER BY playedAt DESC, id DESC;",
  );
};

// Retrieve recently played songs with their song details, newest first.
// Each song appears once, at the position of its most recent play.
export const fetchRecentlyPlayed = async (
  db: SQLiteDatabase,
  limit = 20,
): Promise<RecentlyPlayedSong[]> => {
  return db.getAllAsync<RecentlyPlayedSong>(
    `SELECT songs.*, MAX(history.id) AS historyId, MAX(history.playedAt) AS playedAt
     FROM history
     JOIN songs ON songs.id = history.songId
     GROUP BY songs.id
     ORDER BY historyId DESC
     LIMIT ?;`,
    Math.max(1, Math.floor(limit)),
  );
};

// Retrieve one history entry by its database ID
export const fetchHistoryById = async (
  db: SQLiteDatabase,
  id: number,
): Promise<History | null> => {
  return db.getFirstAsync<History>("SELECT * FROM history WHERE id = ?;", id);
};

// Delete a history entry
export const deleteHistory = async (
  db: SQLiteDatabase,
  id: number,
): Promise<void> => {
  await db.runAsync("DELETE FROM history WHERE id = ?;", id);
};

// Clear all listening history
export const clearHistory = async (db: SQLiteDatabase): Promise<void> => {
  await db.runAsync("DELETE FROM history;");
};
