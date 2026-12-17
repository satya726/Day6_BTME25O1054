import type { LyricLine, Playlist, Track } from "./library";

export type RepeatMode = "off" | "all" | "one";

/** 75 -> "1:15" */
export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const whole = Math.floor(seconds);
  const m = Math.floor(whole / 60);
  const s = whole % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/** The song that plays after the current one, or null when the playlist is over. */
export function nextTrackId(queue: string[], currentId: string, repeat: RepeatMode): string | null {
  if (queue.length === 0) return null;
  const index = queue.indexOf(currentId);
  if (index === -1) return queue[0] ?? null;
  const next = queue[index + 1];
  if (next !== undefined) return next;
  return repeat === "all" ? (queue[0] ?? null) : null;
}

/** The song before the current one; the first song stays where it is unless repeat-all wraps. */
export function previousTrackId(
  queue: string[],
  currentId: string,
  repeat: RepeatMode,
): string | null {
  if (queue.length === 0) return null;
  const index = queue.indexOf(currentId);
  if (index === -1) return queue[0] ?? null;
  if (index > 0) return queue[index - 1] ?? null;
  return repeat === "all" ? (queue[queue.length - 1] ?? null) : currentId;
}

/** Songs still to come after the current one, in play order. */
export function upcomingTrackIds(queue: string[], currentId: string, repeat: RepeatMode): string[] {
  const index = queue.indexOf(currentId);
  if (index === -1) return queue;
  const after = queue.slice(index + 1);
  return repeat === "all" ? [...after, ...queue.slice(0, index)] : after;
}

/** Play order for a playlist. Shuffled, the chosen song stays first and the rest are mixed. */
export function buildQueue(
  sourceIds: string[],
  startId: string,
  shuffle: boolean,
  random: () => number = Math.random,
): string[] {
  if (!shuffle) return [...sourceIds];
  const rest = sourceIds.filter((id) => id !== startId);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const a = rest[i];
    const b = rest[j];
    if (a !== undefined && b !== undefined) {
      rest[i] = b;
      rest[j] = a;
    }
  }
  return sourceIds.includes(startId) ? [startId, ...rest] : rest;
}

/** Index of the lyric line being sung at `time`, or -1 before the first line. */
export function activeLyricIndex(lines: LyricLine[], time: number): number {
  let active = -1;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line !== undefined && line.time <= time) active = i;
    else break;
  }
  return active;
}

/** Songs whose title, artist or album contains every word of the search. */
export function searchTracks(tracks: Track[], query: string): Track[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return tracks;
  return tracks.filter((t) => {
    const haystack = `${t.title} ${t.artist} ${t.album}`.toLowerCase();
    return words.every((w) => haystack.includes(w));
  });
}

/** Newest first, no duplicates, capped. */
export function pushRecent(recent: string[], id: string, limit = 20): string[] {
  return [id, ...recent.filter((r) => r !== id)].slice(0, limit);
}

export function playlistTrackIds(
  playlist: Playlist,
  allIds: string[],
  liked: string[],
  recent: string[],
): string[] {
  switch (playlist.kind) {
    case "all":
      return allIds;
    case "liked":
      return allIds.filter((id) => liked.includes(id));
    case "recent":
      return recent.filter((id) => allIds.includes(id));
    case "custom":
      return playlist.trackIds ?? [];
  }
}
