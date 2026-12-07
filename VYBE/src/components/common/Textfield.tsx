import { StyleSheet, TextInput } from "react-native";
import { musicTheme as colors } from "@/constants/theme";

type Props = {
  placeholder: string;
  backgroundColor?: string;
  value: string;
  onChangeText: (text: string) => void;
  onSubmitEditing: () => void;
};

// A fluid, labeled search field supports hardware keyboards, touch, and narrow split-screen widths.
export default function Textfield({ placeholder, backgroundColor, value, onChangeText, onSubmitEditing }: Props) {
  return (
    <TextInput
      accessibilityLabel="Search songs, albums, or artists"
      style={[styles.input, backgroundColor ? { backgroundColor } : undefined]}
      placeholder={placeholder}
      placeholderTextColor={colors.muted}
      // The page color contrasts with this dark input for a visible caret and selection.
      selectionColor={colors.background}
      value={value}
      onChangeText={onChangeText}
      onSubmitEditing={onSubmitEditing}
      returnKeyType="search"
      autoCorrect={false}
      autoCapitalize="none"
    />
  );
}

// Use the shared dark surface and border for a basic input with a small border; retain responsive sizing and keyboard behavior.
const styles = StyleSheet.create({
  input: { width: "100%", minHeight: 44, borderWidth: 1, borderColor: colors.border, borderRadius: 4, paddingHorizontal: 10, paddingVertical: 10, fontSize: 16, color: colors.text, backgroundColor: colors.surface },
});
