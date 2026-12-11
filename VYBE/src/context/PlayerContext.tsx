//https://chatgpt.com/g/g-p-6aeca1fb11c481919f6f19c02e8d75bc/shared/c/6b0ef5aa-5a9c-83ea-8ea6-e31cc98f254a?owner_user_id=user-lOkMZ1kJ0ZjFtJY2NevTP7Ft
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

// Use the platform to defer browser-only audio without delaying native playback.
import { Platform } from "react-native";

import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { useSQLiteContext } from "expo-sqlite";

import { recordPlay } from "../database/history";
import type { NewSong } from "../types/music";

type RepeatMode = "off" | "one" | "all";

type PlayerContextType = {
  currentSong: NewSong | null;
  queue: NewSong[];
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  isShuffle: boolean;
  repeatMode: RepeatMode;
  // Changes only after a play is stored, so Home can refresh completed SQL writes.
  historyRevision: number;

  playSong: (song: NewSong, songs?: NewSong[]) => void;
  pauseSong: () => void;
  resumeSong: () => void;
  skipSong: () => void;
  previousSong: () => void;

  setQueue: (songs: NewSong[]) => void;
  addToQueue: (song: NewSong) => void;

  toggleShuffle: () => void;
  toggleRepeat: () => void;

  seekTo: (time: number) => void;
  updateProgress: (time: number, total: number) => void;
};

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

export function PlayerProvider({ children }: { children: ReactNode }) {
  // Web audio needs the browser Audio API; native audio can initialize immediately.
  const [canUseAudio, setCanUseAudio] = useState(Platform.OS !== "web");

  // Effects do not run on the server, so web audio starts only after mounting.
  useEffect(() => {
    setCanUseAudio(true);
  }, []);

  // Match the first server/browser render and keep consumers inside their provider.
  if (!canUseAudio) return null;

  return <AudioPlayerProvider>{children}</AudioPlayerProvider>;
}

// A separate component keeps the audio hooks unconditional once audio is available.
function AudioPlayerProvider({ children }: { children: ReactNode }) {
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);
  // Provided by SQLiteProvider in _layout.tsx; used to save listening history.
  const db = useSQLiteContext();

  const [currentSong, setCurrentSong] = useState<NewSong | null>(null);
  const [queue, setQueue] = useState<NewSong[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>("off");
  const [historyRevision, setHistoryRevision] = useState(0);

  const loadAndPlay = (song: NewSong) => {
    if (!song.audioUrl) {
      console.warn(
        "This song does not have a playable audio URL. YouTube playback needs the YouTube player.",
      );
      setIsPlaying(false);
      return;
    }

    player.replace(song.audioUrl);
    player.play(); // https://chatgpt.com/g/g-p-6aeca1fb11c481919f6f19c02e8d75bc-vybe/shared/c/6b0d9898-b630-83e9-80b1-aa90fc677ac5?owner_user_id=user-lOkMZ1kJ0ZjFtJY2NevTP7Ft helped
    // in making the itunes api correspond to play


    setCurrentSong(song);
    setCurrentTime(0);
    setDuration(song.duration || 0);
    setIsPlaying(true);

    // Save the play to SQLite history in the background; a database error must never stop playback.
    recordPlay(db, song)
      .then(() => {
        // Notify Home after the insert completes; pause/resume does not create extra history.
        setHistoryRevision((revision) => revision + 1);
      })
      .catch((error) => {
        console.warn(
          "[VYBE database] Could not save listening history:",
          error,
        );
      });
  };

  const playSong = (song: NewSong, songs?: NewSong[]) => {
    const updatedQueue = songs ?? queue;

    const existingIndex = updatedQueue.findIndex(
      (item) =>
        item.provider === song.provider && item.providerId === song.providerId,
    );

    if (existingIndex !== -1) {
      setQueue(updatedQueue);
      setCurrentIndex(existingIndex);
    } else {
      const newQueue = [...updatedQueue, song];
      setQueue(newQueue);
      setCurrentIndex(newQueue.length - 1);
    }

    loadAndPlay(song);
  };

  const pauseSong = () => {
    player.pause();
    setIsPlaying(false);
  };

  const resumeSong = () => {
    if (currentSong?.audioUrl) {
      // Restart a completed preview through the existing load path; ordinary pauses keep their position.
      if (player.duration > 0 && player.currentTime >= player.duration) {
        loadAndPlay(currentSong);
        return;
      }
      player.play();
      setIsPlaying(true);
    }
  };

  const skipSong = () => {
    if (queue.length === 0 || currentIndex === -1) return;

    if (isShuffle && queue.length > 1) {
      let nextIndex = currentIndex;

      while (nextIndex === currentIndex) {
        nextIndex = Math.floor(Math.random() * queue.length);
      }

      setCurrentIndex(nextIndex);
      loadAndPlay(queue[nextIndex]);
      return;
    }

    const nextIndex = currentIndex + 1;

    if (nextIndex >= queue.length) {
      if (repeatMode === "all") {
        setCurrentIndex(0);
        loadAndPlay(queue[0]);
      } else {
        player.pause();
        setIsPlaying(false);
      }

      return;
    }

    setCurrentIndex(nextIndex);
    loadAndPlay(queue[nextIndex]);
  };

  const previousSong = () => {
    if (queue.length === 0 || currentIndex <= 0) return;

    const previousIndex = currentIndex - 1;

    setCurrentIndex(previousIndex);
    loadAndPlay(queue[previousIndex]);
  };

  const addToQueue = (song: NewSong) => {
    setQueue((previousQueue) => [...previousQueue, song]);
  };

  const toggleShuffle = () => {
    setIsShuffle((previous) => !previous);
  };

  const toggleRepeat = () => {
    setRepeatMode((previous) => {
      if (previous === "off") return "all";
      if (previous === "all") return "one";
      return "off";
    });
  };

  const seekTo = (time: number) => {
    const safeTime = Math.max(0, Math.min(time, duration));
    player.seekTo(safeTime);
    setCurrentTime(safeTime);
  };

  useEffect(() => {
    setCurrentTime(status.currentTime ?? 0);
    setDuration(status.duration ?? 0);
    setIsPlaying(status.playing);
  }, [status.currentTime, status.duration, status.playing]);

  useEffect(() => {
    player.loop = repeatMode === "one";
  }, [player, repeatMode]);

  useEffect(() => {
    if (status.didJustFinish && repeatMode !== "one") {
      skipSong();
    }
  }, [status.didJustFinish]);

  return (
    <PlayerContext.Provider
      value={{
        currentSong,
        queue,
        isPlaying,
        currentTime,
        duration,
        isShuffle,
        repeatMode,
        historyRevision,
        playSong,
        pauseSong,
        resumeSong,
        skipSong,
        previousSong,
        setQueue,
        addToQueue,
        toggleShuffle,
        toggleRepeat,
        seekTo,
        updateProgress: (time, total) => {
          setCurrentTime(time);
          setDuration(total);
        },
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayerContext() {
  const context = useContext(PlayerContext);

  if (!context) {
    throw new Error("usePlayerContext must be used within PlayerProvider");
  }

  return context;
}
