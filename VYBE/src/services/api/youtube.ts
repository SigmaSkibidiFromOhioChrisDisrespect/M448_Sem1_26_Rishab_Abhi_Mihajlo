import type { NewSong } from "../../types/music";

const YOUTUBE_API_KEY = process.env.EXPO_PUBLIC_YOUTUBE_API_KEY;

export async function searchYouTube(query: string): Promise<NewSong[]> {
  if (!YOUTUBE_API_KEY) {
    throw new Error("Missing YouTube API key");
  }

  const params = new URLSearchParams({
    part: "snippet",
    q: query,
    type: "video",
    videoCategoryId: "10",
    videoEmbeddable: "true",
    maxResults: "15",
    key: YOUTUBE_API_KEY,
  });

  const response = await fetch(
    `https://www.googleapis.com/youtube/v3/search?${params}`,
  );

  if (!response.ok) {
    throw new Error(`YouTube error: ${response.status}`);
  }

  const data = await response.json();

  return data.items.map(
    (item: any): NewSong => ({
      title: item.snippet.title,
      artist: item.snippet.channelTitle,
      album: "",
      artworkUrl:
        item.snippet.thumbnails.high?.url ??
        item.snippet.thumbnails.default?.url ??
        "",
      duration: 0,
      provider: "youtube",
      providerId: item.id.videoId,
      audioUrl: null,
    }),
  );
}


type YouTubeSearchResult = {
  items: {
    id: {
      videoId: string;
    };
  }[];
};

// Find a YouTube video for an iTunes song.
export async function findYouTubeVideoId(
  song: Pick<NewSong, "title" | "artist">
): Promise<string> {
  if (!YOUTUBE_API_KEY) {
    throw new Error("Missing YouTube API key");
  }

  const params = new URLSearchParams({
    part: "snippet",
    q: `${song.title} ${song.artist} official audio`,
    type: "video",
    videoCategoryId: "10",
    videoEmbeddable: "true",
    maxResults: "5",
    key: YOUTUBE_API_KEY,
  });

  const response = await fetch(
    `https://www.googleapis.com/youtube/v3/search?${params}`
  );

  if (!response.ok) {
    throw new Error(`YouTube error: ${response.status}`);
  }

  const data: YouTubeSearchResult = await response.json();

  const videoId = data.items[0]?.id.videoId;

  if (!videoId) {
    throw new Error(`No YouTube video found for ${song.title}`);
  }

  return videoId;
}

