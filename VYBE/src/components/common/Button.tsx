import { colors } from "@/constants/colors";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, type AccessibilityState, type PressableProps } from "react-native";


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
    // Accessibility settings to match iPad settings; ChatGPT showed this https://chatgpt.com/s/cx_6b1b6ba78a1481918f93ed4dd22e03e8
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={accessibilityState}
      disabled={disabled}
      onPress={onPress}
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
