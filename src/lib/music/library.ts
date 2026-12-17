import afterglowAudio from "@/assets/audio/afterglow.mp3.asset.json";
import copperSkiesAudio from "@/assets/audio/copper-skies.mp3.asset.json";
import emberDriveAudio from "@/assets/audio/ember-drive.mp3.asset.json";
import lastTrainHomeAudio from "@/assets/audio/last-train-home.mp3.asset.json";
import midnightCircuitAudio from "@/assets/audio/midnight-circuit.mp3.asset.json";
import paperLanternsAudio from "@/assets/audio/paper-lanterns.mp3.asset.json";
import slowBurnAudio from "@/assets/audio/slow-burn.mp3.asset.json";
import staticBloomAudio from "@/assets/audio/static-bloom.mp3.asset.json";
import afterglowCover from "@/assets/covers/afterglow.webp.asset.json";
import copperSkiesCover from "@/assets/covers/copper-skies.webp.asset.json";
import emberDriveCover from "@/assets/covers/ember-drive.webp.asset.json";
import lastTrainHomeCover from "@/assets/covers/last-train-home.webp.asset.json";
import midnightCircuitCover from "@/assets/covers/midnight-circuit.webp.asset.json";
import paperLanternsCover from "@/assets/covers/paper-lanterns.webp.asset.json";
import slowBurnCover from "@/assets/covers/slow-burn.webp.asset.json";
import staticBloomCover from "@/assets/covers/static-bloom.webp.asset.json";

export type LyricLine = { time: number; text: string };

export type Track = {
  id: string;
  title: string;
  artist: string;
  album: string;
  /** Length in seconds. */
  duration: number;
  cover: string;
  src: string;
  lyrics: LyricLine[];
};

/** Spreads lyric lines evenly across the song, leaving room for the intro and the fade out. */
function timed(duration: number, lines: string[]): LyricLine[] {
  const start = 6;
  const end = duration - 8;
  const step = (end - start) / lines.length;
  return lines.map((text, i) => ({ time: Math.round((start + i * step) * 10) / 10, text }));
}

export const TRACKS: Track[] = [
  {
    id: "ember-drive",
    title: "Ember Drive",
    artist: "Nova Vale",
    album: "Night Roads",
    duration: 65,
    cover: emberDriveCover.url,
    src: emberDriveAudio.url,
    lyrics: timed(65, [
      "Headlights low, the city falls behind",
      "Radio hum and nothing on my mind",
      "The sun goes down like a coal in the dust",
      "I keep the wheel, I keep the trust",
      "Ember drive, we're burning slow",
      "Every mile a little glow",
      "Hold the night, don't let it go",
      "Ember drive, wherever the road will go",
    ]),
  },
  {
    id: "midnight-circuit",
    title: "Midnight Circuit",
    artist: "Kairo Lane",
    album: "Wired",
    duration: 66,
    cover: midnightCircuitCover.url,
    src: midnightCircuitAudio.url,
    lyrics: timed(66, [
      "Twelve o'clock and the grid comes alive",
      "Signals racing down the overdrive",
      "I trace your name in lines of light",
      "A closed loop running through the night",
      "Round and round the midnight circuit",
      "Spark to spark, we never break it",
      "Turn it up until we feel it",
      "Round and round, the midnight circuit",
    ]),
  },
  {
    id: "slow-burn",
    title: "Slow Burn",
    artist: "Juno Ash",
    album: "Candlework",
    duration: 68,
    cover: slowBurnCover.url,
    src: slowBurnAudio.url,
    lyrics: timed(68, [
      "No hurry here, the hours bend",
      "A little flame, a patient friend",
      "Smoke writes letters in the air",
      "I read them slow, I leave them there",
      "Let it be a slow burn",
      "Let the quiet take its turn",
      "Nothing left we have to learn",
      "Just a slow, slow burn",
    ]),
  },
  {
    id: "copper-skies",
    title: "Copper Skies",
    artist: "The Low Tides",
    album: "Ridge Lines",
    duration: 66,
    cover: copperSkiesCover.url,
    src: copperSkiesAudio.url,
    lyrics: timed(66, [
      "Up on the ridge where the wind runs thin",
      "The evening pours its copper in",
      "Every cloud a burning sail",
      "Every shadow a longer trail",
      "Under copper skies we stand",
      "Dust and daylight in our hands",
      "Say you'll stay until it ends",
      "Under copper skies again",
    ]),
  },
  {
    id: "afterglow",
    title: "Afterglow",
    artist: "Mira Sol",
    album: "Halo",
    duration: 64,
    cover: afterglowCover.url,
    src: afterglowAudio.url,
    lyrics: timed(64, [
      "The room still warm from where you were",
      "Colours soft, the edges blur",
      "I close my eyes, it's still in view",
      "A ring of light the shape of you",
      "Stay with me in the afterglow",
      "Where the loud things all move slow",
      "Let the last light overflow",
      "Stay with me in the afterglow",
    ]),
  },
  {
    id: "paper-lanterns",
    title: "Paper Lanterns",
    artist: "Oto Field",
    album: "Small Fires",
    duration: 67,
    cover: paperLanternsCover.url,
    src: paperLanternsAudio.url,
    lyrics: timed(67, [
      "We wrote our wishes, folded thin",
      "Lit the wick and breathed them in",
      "One by one they left our hands",
      "Tiny suns above the land",
      "Paper lanterns, rise and roam",
      "Carry what we couldn't hold",
      "Little lights, you're not alone",
      "Paper lanterns, find your home",
    ]),
  },
  {
    id: "static-bloom",
    title: "Static Bloom",
    artist: "Halden",
    album: "Noise Garden",
    duration: 67,
    cover: staticBloomCover.url,
    src: staticBloomAudio.url,
    lyrics: timed(67, [
      "Dead channel, snow across the screen",
      "Something growing in between",
      "Petals made of broken sound",
      "Roots that hum beneath the ground",
      "Watch it open, static bloom",
      "Filling up this empty room",
      "Louder than the afternoon",
      "Watch it open, static bloom",
    ]),
  },
  {
    id: "last-train-home",
    title: "Last Train Home",
    artist: "Nova Vale",
    album: "Night Roads",
    duration: 64,
    cover: lastTrainHomeCover.url,
    src: lastTrainHomeAudio.url,
    lyrics: timed(64, [
      "Platform nine, the clock runs late",
      "Rain on glass and an empty gate",
      "City lights go sliding by",
      "Amber rivers in my eye",
      "I'm on the last train home",
      "Half asleep and half alone",
      "Every stop a place I've known",
      "On the last train, last train home",
    ]),
  },
];

export const TRACKS_BY_ID: ReadonlyMap<string, Track> = new Map(TRACKS.map((t) => [t.id, t]));

export const ALL_TRACK_IDS: string[] = TRACKS.map((t) => t.id);

/** Liked songs a first-time listener starts with, so the list isn't empty. */
export const DEFAULT_LIKED: string[] = ["ember-drive", "afterglow", "paper-lanterns"];

export type PlaylistKind = "all" | "liked" | "recent" | "custom";

export type Playlist = {
  id: string;
  name: string;
  description: string;
  kind: PlaylistKind;
  /** Only for custom playlists; the others are computed from listening activity. */
  trackIds?: string[];
};

export const PLAYLISTS: Playlist[] = [
  { id: "all", name: "All songs", description: "Everything in your library", kind: "all" },
  { id: "liked", name: "Liked music", description: "Songs you gave a heart", kind: "liked" },
  {
    id: "recent",
    name: "Recently played",
    description: "Pick up where you left off",
    kind: "recent",
  },
  {
    id: "night-drive",
    name: "Night Drive",
    description: "Neon roads and steady pulses",
    kind: "custom",
    trackIds: ["ember-drive", "midnight-circuit", "static-bloom", "last-train-home"],
  },
  {
    id: "focus-flow",
    name: "Focus Flow",
    description: "Soft and slow, for deep work",
    kind: "custom",
    trackIds: ["slow-burn", "paper-lanterns", "copper-skies", "afterglow"],
  },
  {
    id: "golden-hour",
    name: "Golden Hour",
    description: "Warm tunes for the day's end",
    kind: "custom",
    trackIds: ["copper-skies", "afterglow", "last-train-home", "ember-drive", "slow-burn"],
  },
];

export const DEFAULT_PLAYLIST_ID = "all";
