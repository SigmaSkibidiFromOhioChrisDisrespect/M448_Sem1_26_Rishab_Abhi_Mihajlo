import YoutubePlayer from "react-native-youtube-iframe";

type YouTubePlayerProps = {
  videoId: string | null;
  isPlaying: boolean;
  onStateChange: (state: string) => void;
};

export default function YouTubePlayerComponent({
  videoId,
  isPlaying,
  onStateChange,
}: YouTubePlayerProps) {
  if (!videoId) {
    return null;
  }

  return (
    <YoutubePlayer
      height={220}
      width="100%"
      videoId={videoId}
      play={isPlaying}
      onChangeState={onStateChange}
    />
  );
}
