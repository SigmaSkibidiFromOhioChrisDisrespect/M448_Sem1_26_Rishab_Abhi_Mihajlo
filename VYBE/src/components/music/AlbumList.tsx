import { FlatList, StyleSheet, Text, View } from "react-native";
import { musicTheme as colors } from "@/constants/theme";
import type { Album } from "@/types/music";
import AlbumCard from "./AlbumCard";

type AlbumListProps = { albums: Album[] };

// Restore the original vertical album list while preserving clickable album rows.
export default function AlbumList({ albums }: AlbumListProps) {
  return (
    <FlatList
      style={styles.list}
      data={albums}
      keyExtractor={(item) => `${item.provider}-${item.providerId}`}
      renderItem={({ item }) => <AlbumCard album={item} />}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      ListEmptyComponent={<Text style={styles.empty}>No albums to display.</Text>}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.content}
    />
  );
}

// Empty feedback shares the page background, rather than a dark song card.
const styles = StyleSheet.create({
  list: { flex: 1 },
  content: { paddingBottom: 20 },
  separator: { height: 12 },
  empty: { color: colors.accent, textAlign: "center", padding: 20 },
});
