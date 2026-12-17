import { Heart, Pause, Play, SearchX } from "lucide-react";

import {
  ALL_TRACK_IDS,
  TRACKS,
  TRACKS_BY_ID,
  type Playlist,
  type Track,
} from "@/lib/music/library";
import { formatTime, playlistTrackIds, searchTracks } from "@/lib/music/player-logic";
import { cn } from "@/lib/utils";

import { Equalizer } from "./equalizer";
import { usePlayer } from "./player-context";

export function BrowsePanel({
  playlist,
  query,
  onPlay,
}: {
  playlist: Playlist;
  query: string;
  onPlay?: () => void;
}) {
  const { current, isPlaying, liked, recent, playTrack, toggle, toggleLike } = usePlayer();
  const searching = query.trim().length > 0;

  const tracks: Track[] = searching
    ? searchTracks(TRACKS, query)
    : playlistTrackIds(playlist, ALL_TRACK_IDS, liked, recent)
        .map((id) => TRACKS_BY_ID.get(id))
        .filter((t): t is Track => t !== undefined);
  const ids = tracks.map((t) => t.id);
  const total = tracks.reduce((sum, t) => sum + t.duration, 0);
  const playingHere = isPlaying && ids.includes(current.id);

  const playAll = () => {
    if (ids.includes(current.id)) {
      toggle();
      return;
    }
    const first = ids[0];
    if (first) {
      playTrack(first, ids);
      onPlay?.();
    }
  };

  const emptyMessage = searching
    ? { title: "No songs found", body: `Nothing matches "${query.trim()}". Try another word.` }
    : playlist.kind === "liked"
      ? { title: "No liked songs yet", body: "Tap the heart on a song to keep it here." }
      : playlist.kind === "recent"
        ? { title: "Nothing played yet", body: "Songs you play will show up here." }
        : { title: "This playlist is empty", body: "There are no songs here yet." };

  return (
    <section aria-label="Songs" className="flex h-full flex-col">
      <header className="grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-end gap-3 px-5 pb-4 pt-5">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            {searching ? "Search" : "Playlist"}
          </p>
          <h1 className="truncate font-display text-2xl font-semibold tracking-tight">
            {searching ? `Results for "${query.trim()}"` : playlist.name}
          </h1>
          <p className="truncate text-sm text-muted-foreground">
            {tracks.length} {tracks.length === 1 ? "song" : "songs"}
            {tracks.length > 0 && ` · ${Math.round(total / 60)} min`}
            {!searching && ` · ${playlist.description}`}
          </p>
        </div>
        <button
          type="button"
          onClick={playAll}
          disabled={tracks.length === 0}
          className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-gradient-primary px-5 text-sm font-bold text-primary-foreground shadow-glow transition-all hover:scale-105 hover:brightness-110 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95 disabled:pointer-events-none disabled:opacity-40"
        >
          {playingHere ? (
            <Pause className="size-4 fill-current" />
          ) : (
            <Play className="size-4 fill-current" />
          )}
          {playingHere ? "Pause" : "Play"}
        </button>
      </header>

      <div className="scrollbar-slim min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        {tracks.length === 0 ? (
          <div className="flex h-full min-h-48 flex-col items-center justify-center gap-2 px-6 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-surface-raised text-primary">
              {searching ? <SearchX className="size-6" /> : <Heart className="size-6" />}
            </span>
            <p className="font-display text-base font-semibold">{emptyMessage.title}</p>
            <p className="text-sm text-muted-foreground">{emptyMessage.body}</p>
          </div>
        ) : (
          <ol className="space-y-1">
            {tracks.map((track, index) => {
              const isCurrent = track.id === current.id;
              const isLiked = liked.includes(track.id);
              return (
                <li
                  key={track.id}
                  className={cn(
                    "group grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-1 rounded-2xl pr-3 transition-colors",
                    isCurrent ? "bg-primary/12" : "hover:bg-accent",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (isCurrent) toggle();
                      else {
                        playTrack(track.id, ids);
                        onPlay?.();
                      }
                    }}
                    aria-label={`${isCurrent && isPlaying ? "Pause" : "Play"} ${track.title} by ${track.artist}`}
                    className="grid min-w-0 cursor-pointer grid-cols-[1.5rem_auto_minmax(0,1fr)] items-center gap-3 rounded-2xl p-2 text-left focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="flex justify-center text-sm tabular-nums text-muted-foreground">
                      {isCurrent ? <Equalizer playing={isPlaying} /> : index + 1}
                    </span>
                    <img
                      src={track.cover}
                      alt=""
                      width={44}
                      height={44}
                      loading={index < 8 ? "eager" : "lazy"}
                      className="size-11 shrink-0 rounded-xl bg-surface-raised object-cover"
                    />
                    <span className="min-w-0">
                      <span
                        className={cn(
                          "block truncate text-sm font-semibold",
                          isCurrent && "text-primary",
                        )}
                      >
                        {track.title}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {track.artist} · {track.album}
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleLike(track.id)}
                    aria-label={isLiked ? `Remove ${track.title} from Liked music` : `Add ${track.title} to Liked music`}
                    aria-pressed={isLiked}
                    className={cn(
                      "flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-background/60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                      isLiked ? "text-primary" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Heart className={cn("size-4", isLiked && "fill-current")} />
                  </button>
                  <span className="w-9 text-right text-xs tabular-nums text-muted-foreground">
                    {formatTime(track.duration)}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
}
