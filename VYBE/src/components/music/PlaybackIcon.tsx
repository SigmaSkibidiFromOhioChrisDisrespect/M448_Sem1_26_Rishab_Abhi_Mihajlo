import { StyleSheet, View } from "react-native";
import { musicTheme } from "@/constants/theme";

// Default to the light foreground used by dark cards and headers.
// Native shapes avoid missing icon fonts and render the same play/pause symbols on iPad and web.
export default function PlaybackIcon({ playing, color = musicTheme.text }: {
  playing: boolean;
  color?: string;
}) {
  return (
    <View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.frame}>
      {playing ? (
        <View style={styles.pause}>
          <View style={[styles.bar, { backgroundColor: color }]} />
          <View style={[styles.bar, { backgroundColor: color }]} />
        </View>
      ) : (
        <View style={[styles.triangle, { borderLeftColor: color }]} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { width: 20, height: 20, alignItems: "center", justifyContent: "center" },
  pause: { flexDirection: "row", gap: 4 },
  bar: { width: 5, height: 16, borderRadius: 1 },
  triangle: { width: 0, height: 0, borderTopWidth: 9, borderBottomWidth: 9, borderLeftWidth: 14, borderTopColor: "transparent", borderBottomColor: "transparent", marginLeft: 3 },
});
