// Context was made with ChatGPT agent, and is used to manage the state of the music player in the application. It provides a centralized way to control playback, manage the queue, and handle playback settings like shuffle and repeat modes.
// https://chatgpt.com/g/g-p-6aeca1fb11c481919f6f19c02e8d75bc-vybe/shared/c/6af48865-c2d8-83ea-b699-95d4e350be69?owner_user_id=user-XSYhecBA8B3XrogS8GpBBlnh


import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  useAudioPlayer,
  useAudioPlayerStatus,
} from "expo-audio";

import type { Song } from "../types/music";

// Repeat options
type RepeatMode = "off" | "one" | "all";

// Player context structure
type PlayerContextType = {
  currentSong: Song | null;
  queue: Song[];
  isPlaying: boolean;

  currentTime: number;
  duration: number;

  isShuffle: boolean;
  repeatMode: RepeatMode;

  playSong: (song: Song) => void;
  pauseSong: () => void;
  resumeSong: () => void;
  skipSong: () => void;
  previousSong: () => void;

  setQueue: (songs: Song[]) => void;
  addToQueue: (song: Song) => void;

  toggleShuffle: () => void;
  toggleRepeat: () => void;

  seekTo: (time: number) => void;
  updateProgress: (time: number, total: number) => void;
};

const PlayerContext = createContext<PlayerContextType | undefined>(
  undefined,
);

export function PlayerProvider({
  children,
}: {
  children: ReactNode;
}) {
  // Actual audio engine
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);

  // Current music
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [queue, setQueue] = useState<Song[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);

  // Playback state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Playback settings
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>("off");

  // Load and play a song
  const loadAndPlay = (song: Song) => {
    if (!song.audioUrl) {
      console.warn("This song has no playable audio URL.");
      setIsPlaying(false);
      return;
    }

    player.replace(song.audioUrl);
    player.play();

    setCurrentSong(song);
    setCurrentTime(0);
    setDuration(song.duration || 0);
    setIsPlaying(true);
  };

  // Play selected song
  const playSong = (song: Song) => {
    const existingIndex = queue.findIndex(
      (item) => item.id === song.id,
    );

    if (existingIndex !== -1) {
      setCurrentIndex(existingIndex);
    } else {
      const updatedQueue = [...queue, song];
      setQueue(updatedQueue);
      setCurrentIndex(updatedQueue.length - 1);
    }

    loadAndPlay(song);
  };

  // Pause music
  const pauseSong = () => {
    player.pause();
    setIsPlaying(false);
  };

  // Resume music
  const resumeSong = () => {
    if (currentSong?.audioUrl) {
      player.play();
      setIsPlaying(true);
    }
  };

  // Skip to next song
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

  // Previous song
  const previousSong = () => {
    if (queue.length === 0 || currentIndex <= 0) return;

    const previousIndex = currentIndex - 1;

    setCurrentIndex(previousIndex);
    loadAndPlay(queue[previousIndex]);
  };

  // Add song to queue
  const addToQueue = (song: Song) => {
    setQueue((previousQueue) => [...previousQueue, song]);
  };

  // Shuffle
  const toggleShuffle = () => {
    setIsShuffle((previous) => !previous);
  };

  // Repeat
  const toggleRepeat = () => {
    setRepeatMode((previous) => {
      if (previous === "off") return "all";
      if (previous === "all") return "one";
      return "off";
    });
  };

  // Seek
  const seekTo = (time: number) => {
    const safeTime = Math.max(0, Math.min(time, duration));
    player.seekTo(safeTime);
    setCurrentTime(safeTime);
  };

  // Synchronize player progress
  useEffect(() => {
    setCurrentTime(status.currentTime ?? 0);
    setDuration(status.duration ?? 0);
    setIsPlaying(status.playing);
  }, [status.currentTime, status.duration, status.playing]);

  // Repeat-one setting
  useEffect(() => {
    player.loop = repeatMode === "one";
  }, [player, repeatMode]);

  // Automatically advance when a song finishes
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

// Custom hook
export function usePlayerContext() {
  const context = useContext(PlayerContext);

  if (!context) {
    throw new Error(
      "usePlayerContext must be used within PlayerProvider",
    );
  }

  return context;
}
