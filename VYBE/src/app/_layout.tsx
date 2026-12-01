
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

export default function RootLayout() {
  return (
    <PlayerProvider>
      <Stack />
    </PlayerProvider>
  );
}
