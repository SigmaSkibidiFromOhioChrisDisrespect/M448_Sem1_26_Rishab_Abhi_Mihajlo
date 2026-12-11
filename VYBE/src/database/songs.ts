//https://chatgpt.com/g/g-p-6aeca1fb11c481919f6f19c02e8d75bc/shared/c/6b0ef5aa-5a9c-83ea-8ea6-e31cc98f254a?owner_user_id=user-lOkMZ1kJ0ZjFtJY2NevTP7Ft

/**
 * Contains functions for managing song data in the database.
 * Handles inserting, retrieving, updating, and deleting songs.
 */

import type { SQLiteDatabase } from "expo-sqlite";
import type { NewSong, Song } from "../types/music";

const VALID_PROVIDERS = ["youtube", "itunes", "soundcloud"];

// Check a song before it is written, and fill safe defaults for optional text,
// so bad API data gives a clear error instead of a raw SQLite constraint error.
export const validateSong = (song: NewSong): NewSong => {
  const providerId = String(song.providerId ?? "").trim();
  const title = String(song.title ?? "").trim();

  if (!VALID_PROVIDERS.includes(song.provider)) {
    throw new Error(`Invalid song provider: ${String(song.provider)}`);
  }
  if (!providerId) throw new Error("A song must have a providerId.");
  if (!title) throw new Error("A song must have a title.");

  return {
    ...song,
    title,
    providerId,
    artist: String(song.artist ?? "").trim() || "Unknown artist",
    album: song.album ?? "",
    artworkUrl: song.artworkUrl ?? "",
    duration:
      Number.isFinite(song.duration) && song.duration > 0
        ? Math.floor(song.duration)
        : 0,
    audioUrl: song.audioUrl ?? null,
  };
};

// Save a song and return its local ID. If the song is already stored (same provider + providerId),
// its details are refreshed and the EXISTING ID is returned instead of failing on the UNIQUE rule.
export const upsertSong = async (
  db: SQLiteDatabase,
  song: NewSong,
): Promise<number> => {
  const clean = validateSong(song);

  await db.runAsync(
    `INSERT INTO songs (
      title, artist, album, artworkUrl, duration, provider, providerId, audioUrl
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT (provider, providerId) DO UPDATE SET
      title = excluded.title,
      artist = excluded.artist,
      album = excluded.album,
      artworkUrl = excluded.artworkUrl,
      duration = excluded.duration,
      audioUrl = excluded.audioUrl;`,
    clean.title,
    clean.artist,
    clean.album,
    clean.artworkUrl,
    clean.duration,
    clean.provider,
    clean.providerId,
    clean.audioUrl,
  );

  const row = await db.getFirstAsync<{ id: number }>(
    "SELECT id FROM songs WHERE provider = ? AND providerId = ?;",
    clean.provider,
    clean.providerId,
  );
  if (!row) throw new Error("Song could not be saved.");
  return row.id;
};

// Retrieve one song by its provider ID (e.g. the iTunes trackId)
export const fetchSongByProviderId = async (
  db: SQLiteDatabase,
  provider: string,
  providerId: string,
): Promise<Song | null> => {
  return db.getFirstAsync<Song>(
    "SELECT * FROM songs WHERE provider = ? AND providerId = ?;",
    provider,
    providerId,
  );
};

// Insert a song (fails if the song already exists — use upsertSong when that can happen)
export const insertSong = async (
  db: SQLiteDatabase,
  newSong: NewSong,
): Promise<number> => {
  const song = validateSong(newSong);
  const result = await db.runAsync(
    `INSERT INTO songs (
      title,
      artist,
      album,
      artworkUrl,
      duration,
      provider,
      providerId,
      audioUrl
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
    song.title,
    song.artist,
    song.album,
    song.artworkUrl,
    song.duration,
    song.provider,
    song.providerId,
    song.audioUrl,
  );

  return result.lastInsertRowId;
};

// Retrieve all songs
export const fetchSongs = async (db: SQLiteDatabase): Promise<Song[]> => {
  return db.getAllAsync<Song>("SELECT * FROM songs ORDER BY id DESC;");
};

// Retrieve one song by its local database ID
export const fetchSongById = async (
  db: SQLiteDatabase,
  id: number,
): Promise<Song | null> => {
  return db.getFirstAsync<Song>("SELECT * FROM songs WHERE id = ?;", id);
};

// Update a song
export const updateSong = async (
  db: SQLiteDatabase,
  id: number,
  updatedSong: NewSong,
): Promise<void> => {
  const song = validateSong(updatedSong);
  await db.runAsync(
    `UPDATE songs
     SET title = ?,
         artist = ?,
         album = ?,
         artworkUrl = ?,
         duration = ?,
         provider = ?,
         providerId = ?,
         audioUrl = ?
     WHERE id = ?;`,
    song.title,
    song.artist,
    song.album,
    song.artworkUrl,
    song.duration,
    song.provider,
    song.providerId,
    song.audioUrl,
    id,
  );
};

// Delete a song
export const deleteSong = async (
  db: SQLiteDatabase,
  id: number,
): Promise<void> => {
  await db.runAsync("DELETE FROM songs WHERE id = ?;", id);
};
