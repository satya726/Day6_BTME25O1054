import { createFileRoute } from "@tanstack/react-router";
import { Disc3, ListMusic, Music2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Group, Panel, Separator, type Layout } from "react-resizable-panels";
import { z } from "zod";

import { BrowsePanel } from "@/components/player/browse-panel";
import { NowPlayingPanel } from "@/components/player/now-playing-panel";
import { PlayerProvider, usePlayer } from "@/components/player/player-context";
import { PlaylistPanel } from "@/components/player/playlist-panel";
import { TopBar } from "@/components/player/top-bar";
import { useIsMobile } from "@/hooks/use-mobile";
import { DEFAULT_PLAYLIST_ID, PLAYLISTS, type Playlist } from "@/lib/music/library";
import { cn } from "@/lib/utils";

const searchSchema = z.object({
  /** Search text typed in the top bar. */
  q: z.string().optional(),
  /** Playlist shown in the middle section. */
  list: z.string().optional(),
});

const TITLE = "Ember — Music Player";
const DESCRIPTION =
  "A clean black and orange music player with playlists, song search, synced lyrics and resizable panels.";

export const Route = createFileRoute("/")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const LAYOUT_KEY = "ember-layout-v1";
const PANEL_IDS = ["library", "browse", "now-playing"] as const;
const FALLBACK_PLAYLIST = PLAYLISTS[0] as Playlist;

function Index() {
  return (
    <PlayerProvider>
      <PlayerShell />
    </PlayerProvider>
  );
}

function PlayerShell() {
  const { q, list } = Route.useSearch();
  const navigate = Route.useNavigate();
  const isMobile = useIsMobile();
  const { toggle, skip } = usePlayer();
  const [mobileTab, setMobileTab] = useState<(typeof PANEL_IDS)[number]>("browse");
  const [savedLayout, setSavedLayout] = useState<Layout | undefined>(undefined);

  const query = q ?? "";
  const playlist =
    PLAYLISTS.find((p) => p.id === (list ?? DEFAULT_PLAYLIST_ID)) ?? FALLBACK_PLAYLIST;

  const setQuery = (value: string) => {
    void navigate({
      to: ".",
      search: (prev) => {
        const next: { q?: string; list?: string } = {};
        if (prev.list) next.list = prev.list;
        if (value) next.q = value;
        return next;
      },
      replace: true,
    });
    if (value) setMobileTab("browse");
  };

  // Bring back the section widths the listener chose last time.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LAYOUT_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as Layout;
      if (PANEL_IDS.every((id) => typeof saved[id] === "number")) setSavedLayout(saved);
    } catch {
      // A broken saved layout just falls back to three equal sections.
    }
  }, []);

  // Space plays or pauses, the arrow keys jump 10 seconds.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, button, a, [role=slider], [contenteditable=true]")) {
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        toggle();
      } else if (e.code === "ArrowRight") skip(1);
      else if (e.code === "ArrowLeft") skip(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle, skip]);

  const library = (
    <PlaylistPanel
      activeId={query ? null : playlist.id}
      onNavigate={() => setMobileTab("browse")}
    />
  );
  const browse = (
    <BrowsePanel playlist={playlist} query={query} onPlay={() => setMobileTab("now-playing")} />
  );
  const nowPlaying = <NowPlayingPanel />;
  const card = "h-full overflow-hidden rounded-3xl bg-surface";

  return (
    <div className="flex h-dvh min-h-0 flex-col bg-background text-foreground">
      <TopBar query={query} onQueryChange={setQuery} />

      {isMobile ? (
        <>
          <main className="min-h-0 flex-1 p-3">
            <div className={card}>
              {mobileTab === "library" ? library : mobileTab === "browse" ? browse : nowPlaying}
            </div>
          </main>
          <nav
            aria-label="Sections"
            className="grid shrink-0 grid-cols-3 gap-1 px-3 pb-3"
          >
            {(
              [
                ["library", "Library", ListMusic],
                ["browse", "Songs", Music2],
                ["now-playing", "Playing", Disc3],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMobileTab(id)}
                aria-current={mobileTab === id ? "page" : undefined}
                className={cn(
                  "flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full text-sm font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                  mobileTab === id
                    ? "bg-gradient-primary text-primary-foreground"
                    : "bg-surface text-muted-foreground",
                )}
              >
                <Icon className="size-4" />
                {label}
              </button>
            ))}
          </nav>
        </>
      ) : (
        <main className="min-h-0 flex-1 p-3 md:px-4 md:pb-4">
          <Group
            id="ember-panels"
            orientation="horizontal"
            key={savedLayout ? "saved" : "equal"}
            {...(savedLayout ? { defaultLayout: savedLayout } : {})}
            onLayoutChanged={(layout, meta) => {
              // Only widths the listener dragged are worth remembering.
              if (!meta.isUserInteraction) return;
              try {
                window.localStorage.setItem(LAYOUT_KEY, JSON.stringify(layout));
              } catch {
                // Not being able to save the widths is harmless.
              }
            }}
            className="h-full"
          >
            <Panel id="library" defaultSize="33.33%" minSize="16%">
              <div className={card}>{library}</div>
            </Panel>
            <ResizeHandle label="Resize playlists and songs" />
            <Panel id="browse" defaultSize="33.34%" minSize="24%">
              <div className={card}>{browse}</div>
            </Panel>
            <ResizeHandle label="Resize songs and now playing" />
            <Panel id="now-playing" defaultSize="33.33%" minSize="24%">
              <div className={card}>{nowPlaying}</div>
            </Panel>
          </Group>
        </main>
      )}
    </div>
  );
}

function ResizeHandle({ label }: { label: string }) {
  return (
    <Separator
      aria-label={label}
      className="group flex w-3 shrink-0 cursor-col-resize items-center justify-center rounded-full focus-visible:outline-hidden"
    >
      <span className="h-10 w-1 rounded-full bg-foreground/15 transition-all group-hover:h-16 group-hover:bg-primary group-focus-visible:h-16 group-focus-visible:bg-primary group-data-[separator=active]:h-16 group-data-[separator=active]:bg-primary" />
    </Separator>
  );
}
