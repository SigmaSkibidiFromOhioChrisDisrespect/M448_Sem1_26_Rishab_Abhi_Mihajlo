// Use the shared button while preserving this screen or card's styles and actions.
// https://chatgpt.com/s/cx_6b1b6ba78a1481918f93ed4dd22e03e8
import Button from "@/components/common/Button";
import { colors } from "@/constants/colors";
import type { NewSong } from "@/types/music";
import { Image, StyleSheet, Text, View } from "react-native";
import PlaybackIcon from "./PlaybackIcon";

type SongCardProps = {
  song: NewSong;
  isCurrent: boolean;
  isPlaying: boolean;
  onPress: (song: NewSong) => void;
};

export default function SongCard({ song, isCurrent, isPlaying, onPress }: SongCardProps) {
  // Only the selected, actively playing song shows Pause; unavailable previews cannot be started.
  const playing = isCurrent && isPlaying;
  const unavailable = !song.audioUrl;
  const action = playing ? "Pause" : isCurrent ? "Resume" : "Play";
  const seconds = Math.max(0, Math.floor(song.duration));
  const duration = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <Button
      accessibilityLabel={unavailable ? `${song.title}, preview unavailable` : `${action} ${song.title} by ${song.artist}`}
      accessibilityState={{ disabled: unavailable, selected: isCurrent }}
      disabled={unavailable}
      onPress={() => onPress(song)}
      style={({ pressed }) => [styles.container, isCurrent && styles.current, pressed && styles.pressed, unavailable && styles.unavailable]}
    >
      <Image source={song.artworkUrl ? { uri: song.artworkUrl } : undefined} style={styles.artwork} />
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>{song.title}</Text>
        <Text style={styles.artist} numberOfLines={1}>{song.artist}</Text>
        {/* iTunes supplies previews; the duration alongside them is the full catalog track length. */}
        <Text style={[styles.detail, isCurrent && styles.activeDetail]} numberOfLines={1}>
          {unavailable ? "Preview unavailable" : playing ? "Playing preview" : isCurrent ? "Paused · tap to resume" : "iTunes preview"}
          {seconds > 0 ? `  ·  Track ${duration}` : ""}
        </Text>
      </View>
      {/* Purple highlights the current song without changing the single accessible row button. */}
      <View style={[styles.control, isCurrent && styles.activeControl]}>
        {unavailable ? <Text style={styles.unavailableMark}>—</Text> : <PlaybackIcon playing={playing} color={isCurrent ? colors.accent : colors.text} />}
      </View>
    </Button>
  );
}

// Compact dark rows keep 52-point covers, readable metadata and the existing 44-point playback target.
// The current song gains an elevated surface and purple outline instead of changing the row layout.
const styles = StyleSheet.create({
  container: { flexDirection: "row", alignItems: "center", backgroundColor: colors.surface, padding: 10, borderRadius: 12, borderWidth: 1, borderColor: colors.transparent, gap: 10, minHeight: 76 },
  current: { backgroundColor: colors.elevated, borderColor: colors.accent },
  pressed: { opacity: 0.8 },
  unavailable: { opacity: 0.6 },
  artwork: { width: 52, height: 52, borderRadius: 8, backgroundColor: colors.elevated },
  info: { flex: 1, minWidth: 0, gap: 2 },
  title: { color: colors.text, fontSize: 15, fontWeight: "600", lineHeight: 20 },
  artist: { color: colors.muted, fontSize: 13, lineHeight: 17 },
  detail: { color: colors.muted, fontSize: 12, lineHeight: 16 },
  activeDetail: { color: colors.text },
  control: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  activeControl: { backgroundColor: colors.accentSoft },
  unavailableMark: { color: colors.muted, fontSize: 20 },
});
