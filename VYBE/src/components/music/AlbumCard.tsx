import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { musicTheme as colors } from "@/constants/theme";
import type { Album } from "@/types/music";

type AlbumCardProps = { album: Album };

export default function AlbumCard({ album }: AlbumCardProps) {
  // Keep the same album navigation and metadata while restoring the original small artwork row.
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
    <Pressable accessibilityRole="button" accessibilityLabel={`Open ${album.title} by ${album.artist}`} accessibilityHint="View the album tracks and available previews" onPress={openAlbum} style={({ pressed }) => [styles.container, pressed && styles.pressed]}>
      <Image source={album.artworkUrl ? { uri: album.artworkUrl } : undefined} style={styles.artwork} accessible={false} />
      <View style={styles.details}>
        <Text style={styles.title} numberOfLines={2}>{album.title}</Text>
        <Text style={styles.artist} numberOfLines={2}>{album.artist}</Text>
      </View>
    </Pressable>
  );
}

// Album rows sit directly on the page background, so use its contrasting accent text.
// Plain, flexible rows retain comfortable touch targets on both phones and iPad.
const styles = StyleSheet.create({
  container: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 65 },
  pressed: { opacity: 0.7 },
  artwork: { width: 65, height: 65, borderRadius: 6, backgroundColor: colors.elevated },
  details: { flex: 1, minWidth: 0, gap: 4 },
  title: { color: colors.accent, fontSize: 16, fontWeight: "600" },
  artist: { color: colors.accent, fontSize: 14 },
});
