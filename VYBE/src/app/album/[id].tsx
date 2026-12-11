// Use the shared button while preserving this screen or card's styles and actions.
import Button from "@/components/common/Button";
// Keep album playback in the same song cards as search, with one scrollable page.
import SongList from "@/components/music/SongList";
import { colors } from "@/constants/colors";
import { getITunesAlbumTracks } from "@/services/api/itunes";
import type { NewSong } from "@/types/music";
import { router, useCanGoBack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Image, StyleSheet, Text, View, useWindowDimensions } from "react-native";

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
  // Keep the cover and metadata side by side only when the tablet has enough room.
  const { width } = useWindowDimensions();
  const wide = width >= 768;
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
        <Button
          accessibilityLabel="Go to search"
          onPress={() => router.replace("/search")}
          style={({ pressed }) => [styles.searchLink, pressed && styles.pressed]}
        >
          <Text style={styles.searchLinkText}>‹ Search</Text>
        </Button>
      )}

      {/* The reference uses prominent artwork and left-aligned album information above compact tracks. */}
      <View style={[styles.hero, wide && styles.heroWide]}>
        <View style={[styles.cover, wide && styles.coverWide]}>
          {artworkUrl ? (
            <Image source={{ uri: artworkUrl }} style={styles.artwork} accessible={false} />
          ) : (
            <Text style={styles.coverFallback} accessible={false}>♫</Text>
          )}
        </View>
        <View style={[styles.details, wide && styles.detailsWide]}>
          <Text style={styles.eyebrow}>ALBUM</Text>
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
          <ActivityIndicator color={colors.accent} accessibilityLabel="Loading album tracks" />
          <Text style={styles.statusText}>Loading album tracks…</Text>
        </View>
      )}
      {error && (
        <View style={styles.errorBox}>
          <Text accessibilityRole="alert" style={styles.error}>{error}</Text>
          {validAlbum && (
            <Button
              accessibilityLabel="Retry loading album tracks"
              onPress={() => setRetry((value) => value + 1)}
              style={({ pressed }) => [styles.retry, pressed && styles.pressed]}
            >
              <Text style={styles.retryText}>Try again</Text>
            </Button>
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

// One shared dark palette styles the album hero, feedback, and track heading on phone and iPad.
const styles = StyleSheet.create({
  screen: { 
    flex: 1, 
    backgroundColor: colors.background
  },
  header: { 
    paddingTop: 4, 
    paddingBottom: 12 

  },
  searchLink: { 
    minHeight: 44, 
    paddingHorizontal: 4, 
    justifyContent: "center", 
    alignSelf: "flex-start", 
    marginBottom: 12
   },
  searchLinkText: { 
    color: colors.text, 
    fontSize: 16 

  },
  pressed: { opacity: 0.75 },
  hero: { 
    alignItems: "center", 
    gap: 22, 
    marginBottom: 28 

  },
  heroWide: { 
    flexDirection: "row", 
    alignItems: "center", 
    gap: 28 },
  cover: { 
    width: "100%", 
    maxWidth: 320, 
    aspectRatio: 1, 
    borderRadius: 12, 
    backgroundColor: colors.elevated, 
    overflow: "hidden", 
    alignItems: "center", 
    justifyContent: "center" },
  coverWide: { 
    width: 240,
  },
  artwork: { 
    width: "100%", 
    height: "100%",
  },
  coverFallback: { 
    color: colors.muted, 
    fontSize: 64
  },
  details: { 
    gap: 7, 
    alignItems: "flex-start", 
    width: "100%" 

  },
  detailsWide: { 
    flex: 1, 
    width: "auto", 
    minWidth: 0 

  },
  eyebrow: { 
    color: colors.muted, 
    fontSize: 10, 
    fontWeight: "700", 
    letterSpacing: 2 

  },
  title: { 
    color: colors.text, 
    fontSize: 28, 
    lineHeight: 34, 
    fontWeight: "700" },
  artist: { 
    color: colors.muted, 
    fontSize: 15, 
    lineHeight: 22 },
  count: { color: colors.muted, fontSize: 12 },
  hint: { 
    color: colors.muted, 
    fontSize: 13, 
    lineHeight: 20, 
    marginTop: 8 
  },
  status: { 
    flexDirection: "row", 
    alignItems: "center", 
    justifyContent: "center", 
    gap: 12, 
    paddingVertical: 24 

  },
  statusText: { 
    color: colors.muted, 
    fontSize: 14 },
  errorBox: { 
    backgroundColor: colors.surface, 
    borderRadius: 12, 
    padding: 16, 
    gap: 12, 
    alignItems: "center" },
  error: { 
    color: colors.danger, 
    fontSize: 14, 
    lineHeight: 21, 
    textAlign: "center" },
  retry: { 
    minHeight: 44, 
    paddingHorizontal: 18, 
    borderRadius: 10, 
    backgroundColor: colors.accent, 
    justifyContent: "center" },
  retryText: { 
    color: colors.onAccent, 
    fontSize: 14, 
    fontWeight: "600" },
  sectionTitle: { 
    color: colors.text, 
    fontSize: 18, 
    fontWeight: "700" },
});
