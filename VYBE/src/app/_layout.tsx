import { colors } from "@/constants/colors";
import { Stack } from "expo-router";
import { SQLiteProvider, type SQLiteDatabase } from "expo-sqlite";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { PlayerProvider } from "../context/PlayerContext";
import { initDb } from "../database/database";
import { runDatabaseSelfTest } from "../database/selfTest";
// Keep the working pause/resume action in the shared themed navigation header.
import HeaderPlaybackControl from "@/components/music/HeaderPlaybackControl";

// Development only: after the real database is ready, run the database self-test on a separate
// throwaway file and print PASS/FAIL lines to the console. Set to false to turn it off.
const RUN_DB_SELF_TEST = __DEV__;

// Defined outside the component so SQLiteProvider receives the same function on every render.
const handleDbInit = async (db: SQLiteDatabase): Promise<void> => {
  await initDb(db);
  if (RUN_DB_SELF_TEST) {
    // Not awaited: the self-test must never delay or block the app from starting.
    runDatabaseSelfTest().catch((error) => console.error("[VYBE DB self-test] crashed:", error));
  }
};

export default function RootLayout() {
  // SQLiteProvider renders nothing if opening the database fails, which looks like a black screen.
  // Keep the error so the problem is visible instead.
  const [dbError, setDbError] = useState<Error | null>(null);

  if (dbError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Could not open the VYBE database.</Text>
        <Text style={styles.errorText}>{dbError.message}</Text>
      </View>
    );
  }

  return (
    // Opens vybe.db and creates the tables before any screen renders, so screens can use useSQLiteContext().
    <SQLiteProvider
      databaseName="vybe.db"
      onInit={handleDbInit}
      onError={(error) => {
        console.error("[VYBE database] Failed to open or initialize:", error);
        setDbError(error);
      }}
    >
      <PlayerProvider>
        {/* Expo controls the status bar without the native-stack option that requires
            UIViewControllerBasedStatusBarAppearance and triggers an iPad error when disabled. */}
        <StatusBar style="light" />
        {/* Blend the existing navigation into the dark canvas; keep the Expo status-bar fix above. */}
        <Stack screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerShadowVisible: false,
          headerTitleStyle: { fontSize: 17, fontWeight: "600" },
          headerTintColor: colors.text,
          contentStyle: { backgroundColor: colors.background },
          headerRight: () => <HeaderPlaybackControl />,
        }}>
          <Stack.Screen name="index" options={{ title: "Home" }} />
          <Stack.Screen name="search" options={{ title: "Search" }} />
          <Stack.Screen name="album/[id]" options={{ title: "Album" }} />
        </Stack>
      </PlayerProvider>
    </SQLiteProvider>
  );
}

// Database failure feedback uses the same surface, text and error colors as the app.
const styles = StyleSheet.create({
  errorContainer: { 
    backgroundColor: colors.surface, 
    flex: 1, 
    alignItems: "center", 
    justifyContent: "center", 
    padding: 20 

  },
  errorTitle: { 
    color: colors.text, 
    fontSize: 18, 
    fontWeight: "600", 
    marginBottom: 8, 
    textAlign: "center" 

  },
  errorText: { 
    color: colors.danger, 
    textAlign: "center" 

  },
});
