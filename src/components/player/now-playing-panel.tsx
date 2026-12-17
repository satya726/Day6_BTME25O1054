import {
  Heart,
  Pause,
  Play,
  Repeat,
  Repeat1,
  RotateCcw,
  RotateCw,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Slider } from "@/components/ui/slider";
import { activeLyricIndex, formatTime } from "@/lib/music/player-logic";
import { cn } from "@/lib/utils";

import { DevicePicker } from "./device-picker";
import { IconButton } from "./icon-button";
import { usePlayer } from "./player-context";

type Tab = "lyrics" | "next";

const sliderClass =
  "cursor-pointer [&_[role=slider]]:size-3.5 [&_[role=slider]]:border-0 [&_[role=slider]]:bg-foreground [&_[role=slider]]:focus-visible:ring-2 [&>span:first-child]:h-1.5 [&>span:first-child]:bg-foreground/15";

export function NowPlayingPanel() {
  const player = usePlayer();
  const { current, isPlaying, currentTime, duration, repeat, shuffle, volume, muted } = player;
  const [tab, setTab] = useState<Tab>("lyrics");
  // While the listener drags the progress bar, show their position instead of the song's.
  const [scrub, setScrub] = useState<number | null>(null);
  const shownTime = scrub ?? currentTime;
  const isLiked = player.liked.includes(current.id);

  const lyricIndex = activeLyricIndex(current.lyrics, currentTime);
  const lyricsBox = useRef<HTMLDivElement | null>(null);
  const activeLine = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const box = lyricsBox.current;
    const line = activeLine.current;
    if (tab !== "lyrics" || !box) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top = line ? line.offsetTop - box.clientHeight / 2 + line.clientHeight / 2 : 0;
    box.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
  }, [lyricIndex, current.id, tab]);

  const VolumeIcon = muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;
  const repeatLabel =
    repeat === "off" ? "Repeat is off" : repeat === "all" ? "Repeating playlist" : "Repeating song";

  return (
    <section aria-label="Now playing" className="flex h-full flex-col px-5 pb-4 pt-5">
      <p className="shrink-0 text-center text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        Now playing
      </p>

      <div className="mx-auto mt-4 aspect-square h-[min(14rem,24vh)] shrink-0">
        <img
          key={current.id}
          src={current.cover}
          alt={`Cover of ${current.album} by ${current.artist}`}
          width={640}
          height={640}
          fetchPriority="high"
          className="size-full rounded-3xl bg-surface-raised object-cover shadow-glow animate-in fade-in-0 zoom-in-95 duration-300"
        />
      </div>

      <div className="mt-4 grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <div className="min-w-0">
          <h2 className="truncate font-display text-xl font-semibold tracking-tight">
            {current.title}
          </h2>
          <p className="truncate text-sm text-muted-foreground">
            {current.artist} · {current.album}
          </p>
        </div>
        <IconButton
          label={isLiked ? "Remove from Liked music" : "Add to Liked music"}
          aria-pressed={isLiked}
          active={isLiked}
          size="sm"
          onClick={() => player.toggleLike(current.id)}
        >
          <Heart className={cn("size-4", isLiked && "fill-current")} />
        </IconButton>
      </div>

      <div className="mt-3 shrink-0">
        <Slider
          aria-label="Song position"
          min={0}
          max={Math.max(1, duration)}
          step={0.5}
          value={[Math.min(shownTime, duration)]}
          onValueChange={(v) => setScrub(v[0] ?? 0)}
          onValueCommit={(v) => {
            player.seek(v[0] ?? 0);
            setScrub(null);
          }}
          className={sliderClass}
        />
        <div className="mt-1.5 flex justify-between text-xs tabular-nums text-muted-foreground">
          <span>{formatTime(shownTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {player.error && (
        <p role="alert" className="mt-1 shrink-0 text-center text-xs text-destructive">
          {player.error}
        </p>
      )}

      <div className="mt-1 flex shrink-0 flex-wrap items-center justify-center gap-x-1 gap-y-2">
        <IconButton label="Previous song" onClick={player.previous}>
          <SkipBack className="size-5 fill-current" />
        </IconButton>
        <IconButton label="Back 10 seconds" onClick={() => player.skip(-1)}>
          <RotateCcw className="size-5" />
        </IconButton>
        <IconButton
          label={isPlaying ? "Pause" : "Play"}
          tone="solid"
          size="lg"
          className="mx-1"
          onClick={player.toggle}
        >
          {isPlaying ? (
            <Pause className="size-6 fill-current" />
          ) : (
            <Play className="ml-0.5 size-6 fill-current" />
          )}
        </IconButton>
        <IconButton label="Forward 10 seconds" onClick={() => player.skip(1)}>
          <RotateCw className="size-5" />
        </IconButton>
        <IconButton label="Next song" onClick={player.next}>
          <SkipForward className="size-5 fill-current" />
        </IconButton>
      </div>

      <div className="mt-2 grid shrink-0 grid-cols-[auto_auto_minmax(0,1fr)_auto] items-center gap-1">
        <IconButton
          label={shuffle ? "Shuffle is on" : "Shuffle is off"}
          aria-pressed={shuffle}
          active={shuffle}
          size="sm"
          onClick={player.toggleShuffle}
        >
          <Shuffle className="size-4" />
        </IconButton>
        <IconButton
          label={repeatLabel}
          aria-pressed={repeat !== "off"}
          active={repeat !== "off"}
          size="sm"
          onClick={player.cycleRepeat}
        >
          {repeat === "one" ? <Repeat1 className="size-4" /> : <Repeat className="size-4" />}
        </IconButton>
        <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-1 pr-2">
          <IconButton label={muted ? "Unmute" : "Mute"} size="sm" onClick={player.toggleMute}>
            <VolumeIcon className="size-4" />
          </IconButton>
          <Slider
            aria-label="Volume"
            min={0}
            max={100}
            step={1}
            value={[muted ? 0 : Math.round(volume * 100)]}
            onValueChange={(v) => player.setVolume((v[0] ?? 0) / 100)}
            className={sliderClass}
          />
        </div>
        <DevicePicker />
      </div>

      <div
        role="tablist"
        aria-label="Lyrics and upcoming songs"
        className="mt-3 grid shrink-0 grid-cols-2 gap-1 rounded-full bg-surface-raised p-1"
      >
        {(
          [
            ["lyrics", "Lyrics"],
            ["next", "Up next"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={cn(
              "h-9 cursor-pointer truncate rounded-full px-3 text-sm font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
              tab === id
                ? "bg-gradient-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "lyrics" ? (
        <div
          ref={lyricsBox}
          role="tabpanel"
          aria-label="Lyrics"
          className="scrollbar-slim relative mt-3 min-h-24 flex-1 overflow-y-auto"
        >
          <div className="space-y-1 py-2">
            {current.lyrics.map((line, i) => (
              <button
                key={line.time}
                ref={i === lyricIndex ? activeLine : undefined}
                type="button"
                onClick={() => player.seek(line.time)}
                aria-current={i === lyricIndex ? "true" : undefined}
                className={cn(
                  "block w-full cursor-pointer rounded-2xl px-3 py-1.5 text-left font-display text-base font-semibold leading-snug transition-colors duration-300 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                  i === lyricIndex
                    ? "text-primary"
                    : i < lyricIndex
                      ? "text-muted-foreground/60 hover:text-foreground"
                      : "text-foreground/80 hover:text-foreground",
                )}
              >
                {line.text}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div
          role="tabpanel"
          aria-label="Up next"
          className="scrollbar-slim mt-3 min-h-24 flex-1 overflow-y-auto"
        >
          {player.upNext.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">
              This is the last song in the playlist.
            </p>
          ) : (
            <ol className="space-y-1">
              {player.upNext.map((track, i) => (
                <li key={track.id}>
                  <button
                    type="button"
                    onClick={() => player.playTrack(track.id)}
                    aria-label={`Play ${track.title} by ${track.artist}`}
                    className="grid w-full cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl p-2 text-left transition-colors hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <img
                      src={track.cover}
                      alt=""
                      width={40}
                      height={40}
                      loading="lazy"
                      className="size-10 shrink-0 rounded-xl bg-surface-raised object-cover"
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{track.title}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {track.artist}
                      </span>
                    </span>
                    <span className="text-xs font-semibold text-primary">
                      {i === 0 ? "Next" : formatTime(track.duration)}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </section>
  );
}
