import { Pressable, StyleSheet, Text } from "react-native";
import { usePlayerContext } from "@/context/PlayerContext";
import PlaybackIcon from "./PlaybackIcon";

// A single header action keeps pause/resume reachable after navigating away from the playing song.
// It deliberately adds no separate player, progress panel, or skip controls.
export default function HeaderPlaybackControl() {
  const { currentSong, isPlaying, pauseSong, resumeSong } = usePlayerContext();
  if (!currentSong) return null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${isPlaying ? "Pause" : "Resume"} current song: ${currentSong.title}`}
      onPress={isPlaying ? pauseSong : resumeSong}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <PlaybackIcon playing={isPlaying} color="#0066CC" />
      <Text style={styles.label}>{isPlaying ? "Pause" : "Resume"}</Text>
    </Pressable>
  );
}

// Use a plain header action while keeping pause/resume accessible on every page.
const styles = StyleSheet.create({
  button: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingHorizontal: 8, marginRight: 8, minHeight: 44 },
  label: { color: "#0066CC", fontSize: 14 },
  pressed: { opacity: 0.7 },
});
