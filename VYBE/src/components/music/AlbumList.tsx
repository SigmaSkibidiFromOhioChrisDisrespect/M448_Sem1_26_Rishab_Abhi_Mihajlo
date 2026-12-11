// Album list in search https://chatgpt.com/g/g-p-6aeca1fb11c481919f6f19c02e8d75bc-vybe/shared/c/6afb217f-b650-83ea-8189-12c7f2a3d0c5?owner_user_id=user-lOkMZ1kJ0ZjFtJY2NevTP7Ft to help with errors and how it should look
import { colors } from "@/constants/colors";
import type { Album } from "@/types/music";
import { FlatList, StyleSheet, Text, View } from "react-native";
import AlbumCard from "./AlbumCard";

type AlbumListProps = { albums: Album[] };

// Keep the existing vertical list and album navigation within the compact search results.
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

// Tighten row spacing and keep empty feedback readable on the near-black page.
const styles = StyleSheet.create({
  list: { flex: 1 },
  content: { paddingBottom: 20 },
  separator: { height: 8 },
  empty: { color: colors.muted, fontSize: 14, lineHeight: 21, textAlign: "center", padding: 20 },
});
