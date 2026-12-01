// AI GENERATED IN ORDER TO TEST THE API, NOT FINAL CODE.

import { FlatList, StyleSheet, Text, View } from "react-native";

import { usePlayerContext } from "@/context/PlayerContext";
import type { NewSong } from "@/types/music";
import SongCard from "./SongCard";

type SongListProps = {
  songs: NewSong[];
};

export default function SongList({ songs }: SongListProps) {
  const { playSong } = usePlayerContext();

  return (
    <FlatList
      data={songs}
      keyExtractor={(item) => `${item.provider}-${item.providerId}`}
      renderItem={({ item }) => (
        <SongCard
          song={item}
          onPress={(selectedSong) => playSong(selectedSong, songs)}
        />
      )}
      ListEmptyComponent={
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No songs to display.</Text>
        </View>
      }
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.list}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    paddingBottom: 20,
  },

  separator: {
    height: 12,
  },

  emptyContainer: {
    alignItems: "center",
    padding: 20,
  },

  emptyText: {
    color: "#888888",
    fontSize: 14,
  },
});
