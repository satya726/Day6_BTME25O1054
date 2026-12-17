import { Link } from "@tanstack/react-router";
import { Clock, Heart, Library, ListMusic, type LucideIcon } from "lucide-react";

import { ALL_TRACK_IDS, PLAYLISTS, TRACKS_BY_ID, type Playlist } from "@/lib/music/library";
import { playlistTrackIds } from "@/lib/music/player-logic";
import { cn } from "@/lib/utils";

import { usePlayer } from "./player-context";

const ICONS: Record<string, LucideIcon> = { all: Library, liked: Heart, recent: Clock };

export function PlaylistPanel({
  activeId,
  onNavigate,
}: {
  activeId: string | null;
  onNavigate?: () => void;
}) {
  const { liked, recent } = usePlayer();
  const builtIn = PLAYLISTS.filter((p) => p.kind !== "custom");
  const custom = PLAYLISTS.filter((p) => p.kind === "custom");

  const item = (playlist: Playlist) => {
    const ids = playlistTrackIds(playlist, ALL_TRACK_IDS, liked, recent);
    const Icon = ICONS[playlist.id] ?? ListMusic;
    const firstId = playlist.kind === "custom" ? ids[0] : undefined;
    const cover = firstId ? TRACKS_BY_ID.get(firstId)?.cover : undefined;
    const active = playlist.id === activeId;
    return (
      <li key={playlist.id}>
        <Link
          to="/"
          search={{ list: playlist.id }}
          {...(onNavigate ? { onClick: onNavigate } : {})}
          aria-current={active ? "page" : undefined}
          className={cn(
            "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-2xl p-2 transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
            active ? "bg-primary/12 text-foreground" : "hover:bg-accent",
          )}
        >
          <span
            className={cn(
              "flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl",
              active ? "bg-gradient-primary text-primary-foreground" : "bg-surface-raised text-primary",
            )}
          >
            {cover ? (
              <img src={cover} alt="" loading="lazy" className="size-full object-cover" />
            ) : (
              <Icon className="size-5" />
            )}
          </span>
          <span className="min-w-0">
            <span className={cn("block truncate text-sm font-semibold", active && "text-primary")}>
              {playlist.name}
            </span>
            <span className="block truncate text-xs text-muted-foreground">
              {ids.length} {ids.length === 1 ? "song" : "songs"}
            </span>
          </span>
        </Link>
      </li>
    );
  };

  return (
    <nav aria-label="Playlists" className="flex h-full flex-col">
      <h2 className="shrink-0 px-5 pb-2 pt-5 font-display text-lg font-semibold">Your library</h2>
      <div className="scrollbar-slim min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        <ul className="space-y-1">{builtIn.map(item)}</ul>
        <h3 className="px-2 pb-2 pt-6 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Playlists
        </h3>
        <ul className="space-y-1">{custom.map(item)}</ul>
      </div>
    </nav>
  );
}
