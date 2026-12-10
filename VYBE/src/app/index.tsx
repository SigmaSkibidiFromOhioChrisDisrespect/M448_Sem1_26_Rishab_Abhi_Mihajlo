import SongList from "@/components/music/SongList";
import { colors } from "@/constants/colors";
import { usePlayerContext } from "@/context/PlayerContext";
import {
  clearHistory,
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
  // Track the delete separately so the button can show progress and report failures.
  const [clearing, setClearing] = useState(false);
  const [clearError, setClearError] = useState(false);

  // Delete listening-history rows through the existing helper; keep saved songs and playback intact.
  const handleClearHistory = async () => {
    if (clearing || loading || songs.length === 0) return;
    setClearing(true);
    setClearError(false);
    try {
      await clearHistory(db);
      // Empty the visible list only after SQLite confirms the deletion succeeded.
      setSongs([]);
    } catch (reason: unknown) {
      console.warn("[VYBE database] Could not clear recently played songs:", reason);
      setClearError(true);
    } finally {
      // Ending the clear operation also triggers a fresh history query below.
      setClearing(false);
    }
  };

  // Refresh when Home regains focus and after a play finishes saving, including plays on Home.
  // Explicit effect dependencies also survive React Compiler's callback memoization.
  useEffect(() => {
    // Cancel any older query while deleting, then reload after the operation finishes.
    if (!isFocused || clearing) return;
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
  }, [db, isFocused, historyRevision, retryCount, clearing]);

  return (
    // Reuse the song rows so playing, pausing and resuming work exactly like Search and Albums.
    <SongList
      songs={songs}
      style={styles.container}
      emptyMessage=""
      header={
        <View style={styles.header}>
          {/* Restyle the existing search action and keep SQL history directly underneath. */}
          <Text style={styles.eyebrow}>YOUR MUSIC</Text>
          <Text style={styles.title}>Find your next favorite.</Text>
          <View style={styles.search}>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/search")}
              style={({ pressed }) => [styles.searchButton, pressed && styles.pressed]}
            >
              <Text style={styles.searchButtonText}>Search for songs</Text>
            </Pressable>
          </View>
          {/* Keep the clear action beside its section, with a touch target and busy/disabled states. */}
          <View style={styles.historyHeading}>
            <Text accessibilityRole="header" style={styles.heading}>
              Recently played
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear recently played"
              accessibilityState={{ disabled: clearing || loading || songs.length === 0, busy: clearing }}
              disabled={clearing || loading || songs.length === 0}
              onPress={handleClearHistory}
              style={({ pressed }) => [styles.clearButton, pressed && styles.pressed, (clearing || loading || songs.length === 0) && styles.disabled]}
            >
              <Text style={styles.clearText}>{clearing ? "Clearing…" : "Clear"}</Text>
            </Pressable>
          </View>
          {/* A failed deletion keeps the existing songs visible and lets the user try Clear again. */}
          {clearError && (
            <Text accessibilityRole="alert" style={styles.clearError}>
              Could not clear recently played songs. Please try again.
            </Text>
          )}
          {loading && songs.length === 0 && (
            <Text style={styles.message}>Loading recently played songs...</Text>
          )}
          {/* Muted text keeps the empty state readable on the shared dark canvas. */}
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


const styles = StyleSheet.create({
  container: { 
    backgroundColor: colors.background 
  },
  header: { 
    marginBottom: 14 
  },
  eyebrow: { 
    color: colors.muted, 
    fontSize: 11, 
    fontWeight: "700", 
    letterSpacing: 2, 
    marginTop: 10 

  },
  title: { 
    color: colors.text, 
    fontSize: 28, 
    lineHeight: 36, 
    fontWeight: "700", 
    marginTop: 10 

  },
  search: { paddingVertical: 24 },
  searchLink: { 
    color: colors.onAccent, 
    fontWeight: "600" 
  },
  // Allow the title and action to wrap at large text sizes while sharing the app palette.
  historyHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 12,
  },
  heading: {
    color: colors.text,
    fontSize: 19,
    fontWeight: "700",
  },
  clearButton: {
    minHeight: 44,
    paddingHorizontal: 16,
    justifyContent: "center",
    backgroundColor: colors.accent,
    borderRadius: 10,
  },
  clearText: {
    color: colors.onAccent,
    fontSize: 13,
    fontWeight: "600",
  },
  disabled: { opacity: 0.45 },
  clearError: {
    color: colors.danger,
    fontSize: 14,
    lineHeight: 22,
    marginTop: 12,
  },
  message: { 
    color: colors.muted, 
    fontSize: 14, 
    lineHeight: 22, 
    marginTop: 12 

  },
  retry: { 
    minHeight: 44, 
    alignSelf: "flex-start", 
    justifyContent: "center", 
    paddingHorizontal: 16, 
    backgroundColor: colors.accent, 
    borderRadius: 10, 
    marginTop: 14 
  },
  searchButton: { 
    backgroundColor: colors.accent, 
    minHeight: 48, 
    paddingVertical: 14, 
    paddingHorizontal: 20, 
    borderRadius: 10, 
    alignItems: "center", 
    justifyContent: "center" 
  },
  searchButtonText: { 
    color: colors.onAccent, 
    fontSize: 15, 
    fontWeight: "600" 
  },
  pressed: { 
    opacity: 0.75,
  },
});
