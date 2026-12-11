// Use the shared button while preserving this screen or card's styles and actions.
import Button from "@/components/common/Button";
import Textfield from "@/components/common/Textfield";
import AlbumList from "@/components/music/AlbumList";
import SongList from "@/components/music/SongList";
import { colors } from "@/constants/colors";
import { useSearch } from "@/hooks/useSearch";
import { useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

export default function SearchScreen() {
  const [query, setQuery] = useState("");
  // Keep the submitted-query fix so typing does not incorrectly show an empty-results message.
  const [submittedQuery, setSubmittedQuery] = useState("");
  const { songs, albums, loading, error, search } = useSearch();
  const handleSearch = () => {
    const cleanedQuery = query.trim();
    if (!cleanedQuery || loading) return;
    setSubmittedQuery(cleanedQuery);
    void search(cleanedQuery);
  };

  return (
    <View style={styles.container}>
      {/* The existing navigation already labels this screen; keep the search field close beneath it. */}
      <View style={styles.content}>
        <View style={styles.searchRow}>
          <View style={styles.field}>
            <Textfield placeholder="Search songs, albums, or artists..." value={query} onChangeText={setQuery} onSubmitEditing={handleSearch} />
          </View>
          {/* Keep an easy-to-tap search action for iPad and hardware keyboard users. */}
          <Button accessibilityLabel="Search" accessibilityState={{ disabled: loading || !query.trim() }} disabled={loading || !query.trim()} onPress={handleSearch} style={({ pressed }) => [styles.searchButton, (pressed || loading || !query.trim()) && styles.dimmed]}>
            <Text style={styles.buttonText}>Search</Text>
          </Button>
        </View>
        {loading && <ActivityIndicator accessibilityLabel="Searching music" size="large" color={colors.accent} style={styles.status} />}
        {error && <Text accessibilityRole="alert" style={styles.error}>{error} Try searching again.</Text>}
        {!loading && albums.length > 0 && (
          <View style={styles.results}>
            <Text style={styles.sectionTitle}>Albums</Text>
            <AlbumList albums={albums} />
          </View>
        )}
        {!loading && songs.length > 0 && (
          <View style={styles.results}>
            <Text style={styles.sectionTitle}>Songs</Text>
            {/* Keep the existing song list and its play/pause behavior inside the result section. */}
            <SongList songs={songs} embedded />
          </View>
        )}
        {/* Restyle existing guidance as a quiet card, like the reference's search introduction. */}
        {!submittedQuery && (
          <View style={styles.introduction}>
            <Text style={styles.introTitle}>Find your music</Text>
            <Text style={styles.message}>Search for your favorite songs, albums, and artists.</Text>
          </View>
        )}
        {!loading && !error && submittedQuery.length > 0 && songs.length === 0 && albums.length === 0 && (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon} accessible={false}><Text style={styles.note}>♫</Text></View>
            <Text style={styles.emptyTitle}>No results found</Text>
            <Text style={styles.emptyMessage}>Try another song, artist, or album.</Text>
          </View>
        )}
      </View>
    </View>
  );
}


const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: colors.background
  },
  content: { 
    flex: 1, 
    width: "100%", 
    maxWidth: 880, 
    alignSelf: "center", 
    padding: 20 
  },
  searchRow: { 
    flexDirection: "row", 
    alignItems: "center", 
    gap: 8 
  },
  field: { 
    flex: 1, 
    minWidth: 0 
  },
  searchButton: { 
    minHeight: 46, 
    paddingHorizontal: 16, 
    borderRadius: 10, 
    backgroundColor: colors.accent, 
    justifyContent: "center" },
  buttonText: { 
    color: colors.onAccent, 
    fontSize: 14, 
    fontWeight: "600" 
  },
  dimmed: { 
    opacity: 0.5 
  },
  status: { 
    marginTop: 28 
  },
  error: { 
    color: colors.danger, 
    backgroundColor: colors.surface, 
    borderRadius: 12, 
    padding: 16, 
    marginTop: 16, 
    lineHeight: 21 
  },
  results: { flex: 1, minHeight: 0, marginTop: 24 },
  sectionTitle: { 
    color: colors.text, 
    fontSize: 18, 
    fontWeight: "700", 
    marginBottom: 12 
  },
  introduction: { 
    backgroundColor: colors.surface, 
    borderRadius: 12, 
    padding: 18, 
    marginTop: 18, 
    gap: 6 
  },
  introTitle: { 
    color: colors.text, 
    fontSize: 15, 
    fontWeight: "600" 
  },
  message: { color: colors.muted, fontSize: 13, lineHeight: 21 },
  emptyState: { 
    flex: 1, 
    alignItems: "center", 
    justifyContent: "center", 
    paddingVertical: 28, 
    gap: 10 
  },
  emptyIcon: { 
    width: 64, 
    height: 64, 
    borderRadius: 20, 
    backgroundColor: colors.accentSoft, 
    alignItems: "center", 
    justifyContent: "center", 
    marginBottom: 6 
  },
  note: { 
    color: colors.accent, 
    fontSize: 30 
  },
  emptyTitle: { 
    color: colors.text, 
    fontSize: 18, 
    fontWeight: "600" 
  },
  emptyMessage: { 
    color: colors.muted, 
    fontSize: 14, 
    lineHeight: 22,
    textAlign: "center" 
    },
});
