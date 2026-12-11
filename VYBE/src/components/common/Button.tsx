import { colors } from "@/constants/colors";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, type AccessibilityState, type PressableProps } from "react-native";

// List the props explicitly, like Textfield, so each button option is easy to see.
type Props = {
  children: ReactNode;
  onPress: () => void;
  backgroundColor?: string;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  accessibilityState?: AccessibilityState;
  style?: PressableProps["style"];
};

export default function Button({
  children,
  onPress,
  backgroundColor,
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
  accessibilityState,
  style,
}: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={accessibilityState}
      disabled={disabled}
      onPress={onPress}
      // Preserve custom styles and pressed feedback; use the default for a plain button.
      style={(state) => [
        typeof style === "function" ? style(state) : style ?? styles.button,
        !style && (state.pressed || disabled) && styles.dimmed,
        backgroundColor ? { backgroundColor } : undefined,
      ]}
    >
      {children}
    </Pressable>
  );
}

// Shared defaults use the existing palette; cards and screen actions supply their own styles.
const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.accent,
  },
  dimmed: {
    opacity: 0.5,
  },
});
