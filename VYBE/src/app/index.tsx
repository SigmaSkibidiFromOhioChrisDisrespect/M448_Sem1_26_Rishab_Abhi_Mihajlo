import SongList from "@/components/music/SongList";
import { musicTheme as colors } from "@/constants/theme";
import { usePlayerContext } from "@/context/PlayerContext";
import {
  fetchRecentlyPlayed,
  type RecentlyPlayedSong,
} from "@/database/history";
import { router, useIsFocused } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function Index() {
  // Read the existing SQL history; the player already saves songs when playback starts.
  const db = useSQLiteContext();
  const isFocused = useIsFocused();
  const { historyRevision } = usePlayerContext();
  const [songs, setSongs] = useState<RecentlyPlayedSong[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  // Refresh when Home regains focus and after a play finishes saving, including plays on Home.
  // Explicit effect dependencies also survive React Compiler's callback memoization.
  useEffect(() => {
    if (!isFocused) return;
    let active = true;
    setLoading(true);
    setError(false);

    // The existing query returns the latest 20 distinct songs, newest first.
    fetchRecentlyPlayed(db, 20)
      .then((recent) => {
        if (active) setSongs(recent);
      })
      .catch((reason: unknown) => {
        if (!active) return;
        console.warn(
          "[VYBE database] Could not load recently played songs:",
          reason,
        );
        setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    // A slow query must not overwrite a newer refresh or update a screen after leaving it.
    return () => {
      active = false;
    };
  }, [db, isFocused, historyRevision, retryCount]);

  return (
    // Reuse the song rows so playing, pausing and resuming work exactly like Search and Albums.
    <SongList
      songs={songs}
      style={styles.container}
      emptyMessage=""
      header={
        <View style={styles.header}>
          {/* Keep the basic home links, with the new history section immediately below them. */}
          <View style={styles.search}>
            <Pressable
              onPress={() => router.push("/search")}
              style={styles.searchButton}
            >
              <Text style={styles.searchButtonText}>Search for songs</Text>
            </Pressable>
          </View>
          <Text accessibilityRole="header" style={styles.heading}>
            Recently played
          </Text>
          {loading && songs.length === 0 && (
            <Text style={styles.message}>Loading recently played songs...</Text>
          )}
          {/* Use readable dark text for the empty state on Home's light background. */}
          {!loading && !error && songs.length === 0 && (
            <Text style={styles.message}>
              No recently played songs yet. Play a song from Search to get
              started.
            </Text>
          )}
          {/* Preserve any loaded songs if a refresh fails and let the user retry without restarting. */}
          {error && (
            <View>
              <Text accessibilityRole="alert" style={styles.message}>
                Could not load recently played songs.
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => setRetryCount((count) => count + 1)}
                style={styles.retry}
              >
                <Text style={styles.searchLink}>Try again</Text>
              </Pressable>
            </View>
          )}
        </View>
      }
    />
  );
}

// Use the shared page background and its dark accent text; the shared song rows provide the existing artwork and controls.
const styles = StyleSheet.create({
  container: { backgroundColor: colors.background },
  header: { marginBottom: 16 },
  search: { alignItems: "center", paddingVertical: 20, gap: 8 },
  searchLabel: { color: colors.accent },
  searchLink: { color: colors.accent },
  heading: {
    color: colors.accent,
    fontSize: 20,
    fontWeight: "600",
    marginTop: 12,
  },
  message: { color: colors.accent, marginTop: 12 },
  retry: {
    minHeight: 44,
    alignSelf: "flex-start",
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  searchButton: {
    backgroundColor: colors.accent,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 15,
    alignSelf: "center",
  },

  searchButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
