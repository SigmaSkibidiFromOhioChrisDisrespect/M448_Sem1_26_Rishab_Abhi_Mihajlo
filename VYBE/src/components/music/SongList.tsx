// https://chatgpt.com/s/cx_6b1b6ba78a1481918f93ed4dd22e03e8 helped with using API for flatlist
import { colors } from "@/constants/colors";
import { usePlayerContext } from "@/context/PlayerContext";
import type { NewSong } from "@/types/music";
import type { ReactElement } from "react";
import { FlatList, StyleSheet, Text, useWindowDimensions, View, type StyleProp, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import SongCard from "./SongCard";

type SongListProps = {
  songs: NewSong[];
  header?: ReactElement;
  emptyMessage?: string;
  // Search supplies its own padding; album pages still use the full scrolling layout.
  embedded?: boolean;
  // Allow a screen to supply its themed background while sharing the same playable song rows.
  style?: StyleProp<ViewStyle>;
};

export default function SongList({ songs, header, emptyMessage = "No songs to display.", embedded = false, style }: SongListProps) {
  const { currentSong, isPlaying, playSong, pauseSong, resumeSong } = usePlayerContext();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  // Match catalog identity, not object identity, so refreshed search/album results share playback state.
  const isCurrentSong = (song: NewSong) => currentSong?.provider === song.provider && currentSong.providerId === song.providerId;
  const toggleSong = (song: NewSong) => {
    if (!song.audioUrl) return;
    if (isCurrentSong(song)) {
      // Pause/resume retains the current position instead of replacing and restarting the source.
      if (isPlaying) pauseSong();
      else resumeSong();
    } else {
      // Keep automatic queue progression away from tracks that have no playable preview.
      playSong(song, songs.filter((item) => Boolean(item.audioUrl)));
    }
  };

  return (
    <FlatList
      style={[styles.list, style]}
      data={songs}
      extraData={{ currentSong, isPlaying }}
      keyExtractor={(item) => `${item.provider}-${item.providerId}`}
      renderItem={({ item }) => <SongCard song={item} isCurrent={isCurrentSong(item)} isPlaying={isPlaying} onPress={toggleSong} />}
      // One vertical list lets headers and results scroll together, including short landscape screens.
      ListHeaderComponent={header}
      ListEmptyComponent={emptyMessage ? <Text style={styles.empty}>{emptyMessage}</Text> : undefined}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      // Match the reference's clean list edges while retaining touch, wheel and keyboard scrolling.
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.content, { paddingTop: embedded ? 0 : 20, paddingHorizontal: embedded ? 0 : width >= 768 ? 32 : 20, paddingBottom: Math.max(insets.bottom, 20) + 20 }]}
    />
  );
}

// Use the near-black canvas, tighter row spacing and muted empty feedback across the existing screens.
// Preserve the centered iPad width and safe-area spacing for phones and split view.
const styles = StyleSheet.create({
  list: { flex: 1, width: "100%", backgroundColor: colors.background },
  content: { width: "100%", maxWidth: 1040, alignSelf: "center", paddingTop: 20 },
  separator: { height: 8 },
  empty: { color: colors.muted, fontSize: 14, textAlign: "center", paddingVertical: 28, lineHeight: 22 },
});
