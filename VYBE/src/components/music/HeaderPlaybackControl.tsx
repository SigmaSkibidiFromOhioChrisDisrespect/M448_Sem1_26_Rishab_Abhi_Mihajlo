import { musicTheme as colors } from "@/constants/theme";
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
      <PlaybackIcon playing={isPlaying} color={colors.text} />
      <Text style={styles.label}>{isPlaying ? "Pause" : "Resume"}</Text>
    </Pressable>
  );
}

// Match the light header text so the icon and label remain visible on the dark surface.
const styles = StyleSheet.create({
  button: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingHorizontal: 8, marginRight: 8, minHeight: 44 },
  label: { color: colors.text, fontSize: 14 },
  pressed: { opacity: 0.7 },
});
