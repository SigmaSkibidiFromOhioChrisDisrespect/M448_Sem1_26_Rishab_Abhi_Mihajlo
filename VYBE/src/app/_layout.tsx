
// import { Stack } from "expo-router";
// import { SQLiteProvider } from "expo-sqlite";

// import { PlayerProvider } from "../context/PlayerContext";
// import { initDb } from "../database/database";

// export default function RootLayout() {
//   return (
//     <SQLiteProvider
//       databaseName="vybe.db"
//       onInit={initDb}
//     >
//       <PlayerProvider>
//         <Stack />
//       </PlayerProvider>
//     </SQLiteProvider>
//   );
// }
//REMOVE AFTER
import { Stack } from "expo-router";
import { PlayerProvider } from "../context/PlayerContext";
// Keep the working pause/resume action with the original standard navigation styling.
import HeaderPlaybackControl from "@/components/music/HeaderPlaybackControl";

export default function RootLayout() {
  return (
    <PlayerProvider>
      {/* Standard headers keep the design basic while retaining the global pause action. */}
      <Stack screenOptions={{
        headerRight: () => <HeaderPlaybackControl />,
      }}>
        <Stack.Screen name="index" options={{ title: "Home" }} />
        <Stack.Screen name="search" options={{ title: "Search" }} />
        <Stack.Screen name="album/[id]" options={{ title: "Album" }} />
      </Stack>
    </PlayerProvider>
  );
}
