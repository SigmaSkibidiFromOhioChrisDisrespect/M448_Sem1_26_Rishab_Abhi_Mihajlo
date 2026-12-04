import { Link } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

// Restore the original basic starting screen and its link to Search.
export default function Index() {
  return (
    <View style={styles.container}>
      <Text>Search</Text>
      <Link href="/search">Search for songs</Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, width: "100%", alignItems: "center", justifyContent: "center", paddingHorizontal: 20 },
});
