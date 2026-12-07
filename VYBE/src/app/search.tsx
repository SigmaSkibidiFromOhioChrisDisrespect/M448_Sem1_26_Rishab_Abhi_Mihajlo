import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import Textfield from "@/components/common/Textfield";
import AlbumList from "@/components/music/AlbumList";
import SongList from "@/components/music/SongList";
import { musicTheme as colors } from "@/constants/theme";
import { useSearch } from "@/hooks/useSearch";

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
      {/* Restore the original plain Search heading and vertical result sections. */}
      <Text style={styles.heading}>Search</Text>
      <View style={styles.searchRow}>
        <View style={styles.field}>
          <Textfield placeholder="Search songs, albums, or artists..." value={query} onChangeText={setQuery} onSubmitEditing={handleSearch} />
        </View>
        {/* Keep an easy-to-tap search action for iPad and hardware keyboard users. */}
        <Pressable accessibilityRole="button" accessibilityLabel="Search" accessibilityState={{ disabled: loading || !query.trim() }} disabled={loading || !query.trim()} onPress={handleSearch} style={({ pressed }) => [styles.searchButton, (pressed || loading || !query.trim()) && styles.dimmed]}>
          <Text style={styles.buttonText}>Search</Text>
        </Pressable>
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
          {/* Embedded layout restores the original spacing while preserving shared play/pause behavior. */}
          <SongList songs={songs} embedded />
        </View>
      )}
      {!submittedQuery && <Text style={styles.message}>Search for your favorite songs, albums, and artists.</Text>}
      {!loading && !error && submittedQuery.length > 0 && songs.length === 0 && albums.length === 0 && (
        <Text style={styles.message}>No results found. Try another search.</Text>
      )}
    </View>
  );
}

// Dark accent text sits on the page canvas; white button text and danger feedback sit on dark surfaces.
// Basic spacing and two bounded lists match the original layout without fixed screen widths.
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20 },
  heading: { color: colors.accent, fontSize: 28, fontWeight: "bold", marginBottom: 20 },
  searchRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  field: { flex: 1, minWidth: 0 },
  searchButton: { minHeight: 44, paddingHorizontal: 12, borderRadius: 4, backgroundColor: colors.elevated, justifyContent: "center" },
  buttonText: { color: colors.text, fontSize: 14 },
  dimmed: { opacity: 0.5 },
  status: { marginTop: 25 },
  error: { color: colors.danger, backgroundColor: colors.surface, marginTop: 15 },
  results: { flex: 1, minHeight: 0, marginTop: 25 },
  sectionTitle: { color: colors.accent, fontSize: 18, fontWeight: "600", marginBottom: 15 },
  message: { color: colors.accent, marginTop: 25, textAlign: "center", lineHeight: 22 },
});
