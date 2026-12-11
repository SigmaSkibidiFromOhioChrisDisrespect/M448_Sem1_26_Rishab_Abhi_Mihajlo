//https://chatgpt.com/g/g-p-6aeca1fb11c481919f6f19c02e8d75bc/shared/c/6b0ef809-515c-83ea-bf1a-c7c52782ba3b?owner_user_id=user-lOkMZ1kJ0ZjFtJY2NevTP7Ft

/**
 * Contains functions for managing search data in the database.
 * Handles saving, retrieving, and organizing the user's recent searches.
 */

import type { SQLiteDatabase } from "expo-sqlite";

// Defines the structure of a saved search
export interface Search {
  id: number;
  query: string;
  searchedAt: string;
}

const MAX_QUERY_LENGTH = 200;

// Insert a search. Blank queries are rejected, and an earlier identical search
// (ignoring upper/lower case) is replaced so the list does not fill with duplicates.
export const insertSearch = async (
  db: SQLiteDatabase,
  query: string,
): Promise<number> => {
  const cleanedQuery = String(query ?? "")
    .trim()
    .slice(0, MAX_QUERY_LENGTH);
  if (!cleanedQuery) {
    throw new Error("Cannot save an empty search.");
  }

  await db.runAsync(
    "DELETE FROM searches WHERE query = ? COLLATE NOCASE;",
    cleanedQuery,
  );
  const result = await db.runAsync(
    `INSERT INTO searches (query)
     VALUES (?);`,
    cleanedQuery,
  );

  return result.lastInsertRowId;
};

// Retrieve all searches (newest first; id breaks ties within the same second)
export const fetchSearches = async (db: SQLiteDatabase): Promise<Search[]> => {
  return db.getAllAsync<Search>(
    "SELECT * FROM searches ORDER BY searchedAt DESC, id DESC;",
  );
};

// Retrieve the most recent searches, newest first
export const fetchRecentSearches = async (
  db: SQLiteDatabase,
  limit = 10,
): Promise<Search[]> => {
  return db.getAllAsync<Search>(
    "SELECT * FROM searches ORDER BY searchedAt DESC, id DESC LIMIT ?;",
    Math.max(1, Math.floor(limit)),
  );
};

// Retrieve one search by its database ID
export const fetchSearchById = async (
  db: SQLiteDatabase,
  id: number,
): Promise<Search | null> => {
  return db.getFirstAsync<Search>("SELECT * FROM searches WHERE id = ?;", id);
};

// Delete one saved search
export const deleteSearch = async (
  db: SQLiteDatabase,
  id: number,
): Promise<void> => {
  await db.runAsync("DELETE FROM searches WHERE id = ?;", id);
};

// Clear all saved searches
export const clearSearches = async (db: SQLiteDatabase): Promise<void> => {
  await db.runAsync("DELETE FROM searches;");
};
