// Use the shared button while preserving this screen or card's styles and actions.
import Button from "@/components/common/Button";
import { colors } from "@/constants/colors";
import { StyleSheet, Text } from "react-native";
import { usePlayerContext } from "@/context/PlayerContext";
import PlaybackIcon from "./PlaybackIcon";

// A single header action keeps pause/resume reachable after navigating away from the playing song.
// It deliberately adds no separate player, progress panel, or skip controls.
export default function HeaderPlaybackControl() {
  const { currentSong, isPlaying, pauseSong, resumeSong } = usePlayerContext();
  if (!currentSong) return null;

  return (
    <Button
      accessibilityLabel={`${isPlaying ? "Pause" : "Resume"} current song: ${currentSong.title}`}
      onPress={isPlaying ? pauseSong : resumeSong}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <PlaybackIcon playing={isPlaying} color={colors.accent} />
      <Text style={styles.label}>{isPlaying ? "Pause" : "Resume"}</Text>
    </Button>
  );
}

// A compact purple-tinted pill matches the active song while keeping a 44-point touch target.
const styles = StyleSheet.create({
  button: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingHorizontal: 12, marginRight: 4, minHeight: 44, borderRadius: 22, backgroundColor: colors.accentSoft },
  label: { color: colors.text, fontSize: 13, fontWeight: "600" },
  pressed: { opacity: 0.8 },
});
