import { colors } from "@/constants/colors";
import { StyleSheet, TextInput } from "react-native";

type Props = {
  placeholder: string;
  backgroundColor?: string;
  value: string;
  onChangeText: (text: string) => void;
  onSubmitEditing: () => void;
};


export default function Textfield({ placeholder, backgroundColor, value, onChangeText, onSubmitEditing }: Props) {
  return (
    <TextInput
      accessibilityLabel="Search songs, albums, or artists"
      style={[styles.input, backgroundColor ? { backgroundColor } : undefined]}
      placeholder={placeholder}
      placeholderTextColor={colors.muted}
      selectionColor={colors.accent}
      value={value}
      onChangeText={onChangeText}
      onSubmitEditing={onSubmitEditing}
      returnKeyType="search"
      autoCorrect={false}
      autoCapitalize="none"
    />
  );
}


const styles = StyleSheet.create({
  input: { 
    width: "100%", 
    minHeight: 48, 
    borderWidth: 1, 
    borderColor: colors.border, 
    borderRadius: 14, 
    paddingHorizontal: 16, 
    paddingVertical: 12, 
    fontSize: 15, 
    color: colors.text, 
    backgroundColor: colors.surface 

  },
});
