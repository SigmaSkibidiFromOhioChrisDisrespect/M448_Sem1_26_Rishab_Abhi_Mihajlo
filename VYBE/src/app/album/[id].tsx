// Keep album playback in the same song cards as search, with one scrollable page.
import { useEffect, useState } from "react";
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { router, useCanGoBack, useLocalSearchParams } from "expo-router";
import SongList from "@/components/music/SongList";
import { musicTheme } from "@/constants/theme";
import { getITunesAlbumTracks } from "@/services/api/itunes";
import type { NewSong } from "@/types/music";

// Normalize route values instead of trusting a type annotation on a direct URL.
type AlbumParams = {
  id?: string | string[];
  provider?: string | string[];
  title?: string | string[];
  artist?: string | string[];
  artworkUrl?: string | string[];
};
const firstParam = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value)?.trim() ?? "";

type AlbumLoadState = {
  key: string;
  songs: NewSong[];
  loading: boolean;
  error: string | null;
};

export default function AlbumDetailsScreen() {
  const params = useLocalSearchParams<AlbumParams>();
  // Subscribe to navigation state instead of reading the imperative router during render.
  const canGoBack = useCanGoBack();
  const albumId = firstParam(params.id);
  const provider = firstParam(params.provider) || "itunes";
  const albumKey = `${provider}:${albumId}`;
  const validAlbum = /^[1-9]\d*$/.test(albumId) && provider === "itunes";
  const [retry, setRetry] = useState(0);
  const [loadState, setLoadState] = useState<AlbumLoadState>({
    key: albumKey, songs: [], loading: true, error: null,
  });

  // Hide a previous album immediately when the URL changes, before the next effect runs.
  const { songs, loading, error } = loadState.key === albumKey
    ? loadState
    : { songs: [], loading: true, error: null };

  useEffect(() => {
    let active = true;
    setLoadState({ key: albumKey, songs: [], loading: true, error: null });

    // Invalid or unsupported links must finish loading without sending a malformed lookup.
    if (!validAlbum) {
      setLoadState({
        key: albumKey, songs: [], loading: false,
        error: "This album link is unavailable. Open an album from search.",
      });
      return () => { active = false; };
    }

    getITunesAlbumTracks(albumId)
      .then((results) => {
        if (active) setLoadState({ key: albumKey, songs: results, loading: false, error: null });
      })
      .catch(() => {
        if (active) setLoadState({
          key: albumKey, songs: [], loading: false,
          error: "Could not load the album. Check your connection and try again.",
        });
      });

    // Ignore a late response after navigating away, choosing another album, or retrying.
    return () => { active = false; };
  }, [albumId, albumKey, validAlbum, retry]);

  // Deep links may omit display metadata; loaded tracks provide a useful fallback.
  const title = firstParam(params.title) || songs[0]?.album || "Album";
  const artist = firstParam(params.artist) || songs[0]?.artist || "Album tracks";
  const artworkUrl = firstParam(params.artworkUrl) || songs[0]?.artworkUrl;
  const previewCount = songs.filter((song) => Boolean(song.audioUrl)).length;

  const header = (
    <View style={styles.header}>
      {/* A direct album URL has no stack back button, so provide a way into search. */}
      {!canGoBack && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go to search"
          onPress={() => router.replace("/search")}
          style={({ pressed }) => [styles.searchLink, pressed && styles.pressed]}
        >
          <Text style={styles.searchLinkText}>‹ Search</Text>
        </Pressable>
      )}

      {/* Restore the simple centered album header while keeping it in the scrolling track list. */}
      <View style={styles.hero}>
        <View style={styles.cover}>
          {artworkUrl ? (
            <Image source={{ uri: artworkUrl }} style={styles.artwork} accessible={false} />
          ) : (
            <Text style={styles.coverFallback} accessible={false}>♫</Text>
          )}
        </View>
        <View style={styles.details}>
          <Text accessibilityRole="header" style={styles.title}>{title}</Text>
          <Text style={styles.artist}>{artist}</Text>
          <Text style={styles.count}>
            {loading ? "Loading tracks…" : error ? "Album previews" :
              `${songs.length} ${songs.length === 1 ? "track" : "tracks"} · ${previewCount} ${previewCount === 1 ? "preview" : "previews"}`}
          </Text>
          <Text style={styles.hint}>Tap a track to play or pause its preview.</Text>
        </View>
      </View>

      {/* Loading and retry feedback live in the header, avoiding another nested vertical list. */}
      {loading && (
        <View style={styles.status}>
          <ActivityIndicator color={musicTheme.accent} accessibilityLabel="Loading album tracks" />
          <Text style={styles.statusText}>Loading album tracks…</Text>
        </View>
      )}
      {error && (
        <View style={styles.errorBox}>
          <Text accessibilityRole="alert" style={styles.error}>{error}</Text>
          {validAlbum && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Retry loading album tracks"
              onPress={() => setRetry((value) => value + 1)}
              style={({ pressed }) => [styles.retry, pressed && styles.pressed]}
            >
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          )}
        </View>
      )}
      {!loading && !error && <Text accessibilityRole="header" style={styles.sectionTitle}>Tracks</Text>}
    </View>
  );

  return (
    <View style={styles.screen}>
      {/* Shared cards provide play/pause, disabled unavailable previews, and the current-song state. */}
      <SongList
        songs={loading || error ? [] : songs}
        header={header}
        emptyMessage={loading || error ? "" : "No tracks found for this album."}
      />
    </View>
  );
}

// Use dark accent text on the page canvas, keeping light text on dark artwork placeholders and retry buttons.
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: musicTheme.background },
  header: { paddingTop: 20, paddingBottom: 12 },
  searchLink: { minHeight: 44, paddingHorizontal: 12, justifyContent: "center", alignSelf: "flex-start", marginBottom: 12 },
  searchLinkText: { color: musicTheme.accent, fontSize: 18 },
  pressed: { opacity: 0.75 },
  hero: { alignItems: "center", gap: 20, marginBottom: 30 },
  cover: { width: 190, height: 190, borderRadius: 12, backgroundColor: musicTheme.elevated, overflow: "hidden", alignItems: "center", justifyContent: "center" },
  artwork: { width: "100%", height: "100%" },
  coverFallback: { color: musicTheme.muted, fontSize: 64 },
  details: { gap: 8, alignItems: "center", width: "100%" },
  title: { color: musicTheme.accent, fontSize: 24, lineHeight: 30, fontWeight: "bold", textAlign: "center" },
  artist: { color: musicTheme.accent, fontSize: 16, lineHeight: 23, textAlign: "center" },
  count: { color: musicTheme.accent, fontSize: 13 },
  hint: { color: musicTheme.accent, fontSize: 13, lineHeight: 20, textAlign: "center", marginTop: 4 },
  status: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 12, paddingVertical: 24 },
  statusText: { color: musicTheme.accent, fontSize: 14 },
  errorBox: { backgroundColor: musicTheme.surface, paddingVertical: 12, gap: 12, alignItems: "center" },
  error: { color: musicTheme.danger, fontSize: 14, lineHeight: 21, textAlign: "center" },
  retry: { minHeight: 44, paddingHorizontal: 18, borderRadius: 6, backgroundColor: musicTheme.elevated, justifyContent: "center" },
  retryText: { color: musicTheme.text, fontSize: 14 },
  sectionTitle: { color: musicTheme.accent, fontSize: 18, fontWeight: "600" },
});
