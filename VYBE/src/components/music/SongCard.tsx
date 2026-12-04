import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { musicTheme as colors } from "@/constants/theme";
import type { NewSong } from "@/types/music";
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
    <Pressable
      accessibilityRole="button"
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
      {/* The entire row is one accessible button, including the 44-point icon target. */}
      <View style={styles.control}>
        {unavailable ? <Text style={styles.unavailableMark}>—</Text> : <PlaybackIcon playing={playing} color={colors.text} />}
      </View>
    </Pressable>
  );
}

// Restore plain gray song rows and white icons while preserving playback state and touch targets.
const styles = StyleSheet.create({
  container: { flexDirection: "row", alignItems: "center", backgroundColor: colors.surface, padding: 10, borderRadius: 8, gap: 12, minHeight: 80 },
  current: { backgroundColor: colors.accentSoft },
  pressed: { opacity: 0.75 },
  unavailable: { opacity: 0.6 },
  artwork: { width: 60, height: 60, borderRadius: 6, backgroundColor: colors.elevated },
  info: { flex: 1, minWidth: 0, gap: 4 },
  title: { color: colors.text, fontSize: 15, fontWeight: "600" },
  artist: { color: colors.muted, fontSize: 13 },
  detail: { color: colors.muted, fontSize: 11 },
  activeDetail: { color: colors.text },
  control: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  unavailableMark: { color: colors.muted, fontSize: 20 },
});
