// Use the shared button while preserving this screen or card's styles and actions.
// Displaying album https://chatgpt.com/g/g-p-6aeca1fb11c481919f6f19c02e8d75bc-vybe/shared/c/6afb217f-b650-83ea-8189-12c7f2a3d0c5?owner_user_id=user-lOkMZ1kJ0ZjFtJY2NevTP7Ft
import Button from "@/components/common/Button";
import { colors } from "@/constants/colors";
import type { Album } from "@/types/music";
import { router } from "expo-router";
import { Image, StyleSheet, Text, View } from "react-native";

type AlbumCardProps = { album: Album };

export default function AlbumCard({ album }: AlbumCardProps) {
  // Keep the existing album route and metadata when opening a compact album row.
  const openAlbum = () => router.push({
    pathname: "/album/[id]",
    params: {
      id: album.providerId,
      provider: album.provider,
      title: album.title,
      artist: album.artist,
      artworkUrl: album.artworkUrl,
    },
  });

  return (
    <Button accessibilityLabel={`Open ${album.title} by ${album.artist}`} accessibilityHint="View the album tracks and available previews" onPress={openAlbum} style={({ pressed }) => [styles.container, pressed && styles.pressed]}>
      <Image source={album.artworkUrl ? { uri: album.artworkUrl } : undefined} style={styles.artwork} accessible={false} />
      <View style={styles.details}>
        <Text style={styles.title} numberOfLines={2}>{album.title}</Text>
        <Text style={styles.artist} numberOfLines={2}>{album.artist}</Text>
      </View>
    </Button>
  );
}

// Small covers, bright titles and muted artists keep the album rows consistent with song results.
// The whole row remains a generous touch target on phones and iPad.
const styles = StyleSheet.create({
  container: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 72, padding: 10, borderRadius: 12, backgroundColor: colors.surface },
  pressed: { backgroundColor: colors.elevated },
  artwork: { width: 52, height: 52, borderRadius: 8, backgroundColor: colors.elevated },
  details: { flex: 1, minWidth: 0, gap: 3 },
  title: { color: colors.text, fontSize: 15, fontWeight: "600", lineHeight: 20 },
  artist: { color: colors.muted, fontSize: 13, lineHeight: 18 },
});
