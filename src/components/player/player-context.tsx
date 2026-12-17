import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { ALL_TRACK_IDS, DEFAULT_LIKED, TRACKS, TRACKS_BY_ID, type Track } from "@/lib/music/library";
import {
  buildQueue,
  nextTrackId,
  previousTrackId,
  pushRecent,
  upcomingTrackIds,
  type RepeatMode,
} from "@/lib/music/player-logic";

const STORAGE_KEY = "ember-player-v1";
const SKIP_SECONDS = 10;

export type OutputDevice = { id: string; label: string };

type SinkAudio = HTMLAudioElement & { setSinkId?: (id: string) => Promise<void> };

type Saved = {
  liked?: string[];
  recent?: string[];
  volume?: number;
  shuffle?: boolean;
  repeat?: RepeatMode;
  currentId?: string;
};

type PlayerValue = {
  current: Track;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeat: RepeatMode;
  liked: string[];
  recent: string[];
  upNext: Track[];
  error: string | null;
  devices: OutputDevice[];
  deviceId: string;
  canChooseDevice: boolean;
  deviceNamesHidden: boolean;
  deviceError: string | null;
  playTrack: (id: string, sourceIds?: string[]) => void;
  toggle: () => void;
  next: () => void;
  previous: () => void;
  seek: (seconds: number) => void;
  skip: (direction: 1 | -1) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  toggleLike: (id: string) => void;
  chooseDevice: (id: string) => void;
  revealDeviceNames: () => void;
  refreshDevices: () => void;
};

const PlayerContext = createContext<PlayerValue | null>(null);

export function usePlayer(): PlayerValue {
  const value = useContext(PlayerContext);
  if (!value) throw new Error("usePlayer must be used inside PlayerProvider");
  return value;
}

const FIRST_TRACK = TRACKS[0] as Track;

export function PlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<SinkAudio | null>(null);
  const [currentId, setCurrentId] = useState(FIRST_TRACK.id);
  const [sourceIds, setSourceIds] = useState<string[]>(ALL_TRACK_IDS);
  const [queue, setQueue] = useState<string[]>(ALL_TRACK_IDS);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(FIRST_TRACK.duration);
  const [volume, setVolumeState] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>("off");
  const [liked, setLiked] = useState<string[]>(DEFAULT_LIKED);
  const [recent, setRecent] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  const [devices, setDevices] = useState<OutputDevice[]>([]);
  const [deviceId, setDeviceId] = useState("default");
  const [canChooseDevice, setCanChooseDevice] = useState(false);
  const [deviceNamesHidden, setDeviceNamesHidden] = useState(false);
  const [deviceError, setDeviceError] = useState<string | null>(null);

  const current = TRACKS_BY_ID.get(currentId) ?? FIRST_TRACK;

  // Audio events fire outside React's render, so they read the latest values from here.
  const latest = useRef({ queue, currentId, repeat });
  latest.current = { queue, currentId, repeat };

  const load = useCallback((id: string, autoplay: boolean) => {
    const audio = audioRef.current;
    const track = TRACKS_BY_ID.get(id);
    if (!audio || !track) return;
    setError(null);
    setCurrentId(id);
    setCurrentTime(0);
    setDuration(track.duration);
    audio.src = track.src;
    audio.currentTime = 0;
    if (autoplay) {
      setRecent((r) => pushRecent(r, id));
      audio.play().catch(() => {
        setIsPlaying(false);
        setError("This song couldn't be played. Check your connection and try again.");
      });
    } else {
      audio.pause();
    }
  }, []);

  // Restore what the listener left behind, then create the audio element (browser only).
  useEffect(() => {
    let saved: Saved = {};
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) saved = JSON.parse(raw) as Saved;
    } catch {
      saved = {};
    }
    const startId =
      saved.currentId && TRACKS_BY_ID.has(saved.currentId) ? saved.currentId : FIRST_TRACK.id;
    const startVolume =
      typeof saved.volume === "number" ? Math.min(1, Math.max(0, saved.volume)) : 0.8;
    if (Array.isArray(saved.liked)) setLiked(saved.liked.filter((id) => TRACKS_BY_ID.has(id)));
    if (Array.isArray(saved.recent)) setRecent(saved.recent.filter((id) => TRACKS_BY_ID.has(id)));
    if (typeof saved.shuffle === "boolean") setShuffle(saved.shuffle);
    if (saved.repeat === "off" || saved.repeat === "all" || saved.repeat === "one") {
      setRepeat(saved.repeat);
    }
    setVolumeState(startVolume);
    setCurrentId(startId);
    setDuration((TRACKS_BY_ID.get(startId) ?? FIRST_TRACK).duration);
    if (saved.shuffle) setQueue(buildQueue(ALL_TRACK_IDS, startId, true));

    const audio: SinkAudio = new Audio();
    audio.preload = "metadata";
    audio.volume = startVolume;
    audio.src = (TRACKS_BY_ID.get(startId) ?? FIRST_TRACK).src;
    audioRef.current = audio;
    setCanChooseDevice(typeof audio.setSinkId === "function");

    const onTime = () => setCurrentTime(audio.currentTime);
    const onMeta = () => {
      if (Number.isFinite(audio.duration)) setDuration(audio.duration);
    };
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onError = () => {
      setIsPlaying(false);
      setError("This song couldn't be loaded. Check your connection and try again.");
    };
    const onEnded = () => {
      const { queue: q, currentId: id, repeat: mode } = latest.current;
      if (mode === "one") {
        audio.currentTime = 0;
        void audio.play();
        return;
      }
      const nextId = nextTrackId(q, id, mode);
      if (nextId) loadRef.current(nextId, true);
      else setIsPlaying(false);
    };
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("error", onError);
    audio.addEventListener("ended", onEnded);
    setLoaded(true);
    return () => {
      audio.pause();
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("error", onError);
      audio.removeEventListener("ended", onEnded);
      audio.removeAttribute("src");
      audioRef.current = null;
    };
  }, []);

  const loadRef = useRef(load);
  loadRef.current = load;

  // Remember likes, history and settings on this device.
  useEffect(() => {
    if (!loaded) return;
    const saved: Saved = { liked, recent, volume, shuffle, repeat, currentId };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch {
      // Storage can be full or blocked; the player still works without it.
    }
  }, [loaded, liked, recent, volume, shuffle, repeat, currentId]);

  const playTrack = useCallback(
    (id: string, ids?: string[]) => {
      const source = ids && ids.length > 0 ? ids : sourceIds;
      const inSource = source.includes(id) ? source : [id, ...source];
      setSourceIds(inSource);
      setQueue(buildQueue(inSource, id, shuffle));
      load(id, true);
    },
    [load, shuffle, sourceIds],
  );

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      setError(null);
      setRecent((r) => pushRecent(r, latest.current.currentId));
      audio.play().catch(() => {
        setError("This song couldn't be played. Check your connection and try again.");
      });
    } else {
      audio.pause();
    }
  }, []);

  const next = useCallback(() => {
    const audio = audioRef.current;
    const nextId = nextTrackId(queue, currentId, repeat === "one" ? "all" : repeat);
    // At the end of the playlist the forward button wraps to the first song.
    const target = nextId ?? queue[0];
    if (target) load(target, audio ? !audio.paused || nextId !== null : false);
  }, [queue, currentId, repeat, load]);

  const previous = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    // Like most players: a song that's already under way restarts first.
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    const prevId = previousTrackId(queue, currentId, repeat === "one" ? "all" : repeat);
    if (prevId && prevId !== currentId) load(prevId, !audio.paused);
    else {
      audio.currentTime = 0;
      setCurrentTime(0);
    }
  }, [queue, currentId, repeat, load]);

  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const max = Number.isFinite(audio.duration) ? audio.duration : seconds;
    const clamped = Math.min(Math.max(0, seconds), Math.max(0, max - 0.2));
    audio.currentTime = clamped;
    setCurrentTime(clamped);
  }, []);

  const skip = useCallback(
    (direction: 1 | -1) => {
      const audio = audioRef.current;
      if (audio) seek(audio.currentTime + direction * SKIP_SECONDS);
    },
    [seek],
  );

  const setVolume = useCallback((value: number) => {
    const v = Math.min(1, Math.max(0, value));
    setVolumeState(v);
    setMuted(false);
    const audio = audioRef.current;
    if (audio) {
      audio.volume = v;
      audio.muted = false;
    }
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      const audio = audioRef.current;
      if (audio) audio.muted = !m;
      return !m;
    });
  }, []);

  const toggleShuffle = useCallback(() => {
    setShuffle((on) => {
      setQueue(buildQueue(sourceIds, currentId, !on));
      return !on;
    });
  }, [sourceIds, currentId]);

  const cycleRepeat = useCallback(() => {
    setRepeat((mode) => (mode === "off" ? "all" : mode === "all" ? "one" : "off"));
  }, []);

  const toggleLike = useCallback((id: string) => {
    setLiked((ids) => (ids.includes(id) ? ids.filter((l) => l !== id) : [...ids, id]));
  }, []);

  const refreshDevices = useCallback(() => {
    const media = typeof navigator !== "undefined" ? navigator.mediaDevices : undefined;
    if (!media?.enumerateDevices) return;
    media
      .enumerateDevices()
      .then((all) => {
        const outputs = all.filter((d) => d.kind === "audiooutput" && d.deviceId !== "default");
        setDeviceNamesHidden(outputs.length === 0 || outputs.some((d) => !d.label));
        setDevices(
          outputs
            .filter((d) => d.deviceId)
            .map((d, i) => ({ id: d.deviceId, label: d.label || `Audio device ${i + 1}` })),
        );
      })
      .catch(() => setDevices([]));
  }, []);

  useEffect(() => {
    refreshDevices();
    const media = navigator.mediaDevices;
    if (!media?.addEventListener) return;
    media.addEventListener("devicechange", refreshDevices);
    return () => media.removeEventListener("devicechange", refreshDevices);
  }, [refreshDevices]);

  const chooseDevice = useCallback((id: string) => {
    const audio = audioRef.current;
    if (!audio?.setSinkId) return;
    setDeviceError(null);
    audio
      .setSinkId(id === "default" ? "" : id)
      .then(() => setDeviceId(id))
      .catch(() => setDeviceError("Couldn't switch to that device. It may have been unplugged."));
  }, []);

  // Browsers only reveal speaker names after the listener allows audio access once.
  const revealDeviceNames = useCallback(() => {
    const media = navigator.mediaDevices;
    if (!media?.getUserMedia) {
      setDeviceError("This browser doesn't share its list of audio devices.");
      return;
    }
    setDeviceError(null);
    media
      .getUserMedia({ audio: true })
      .then((stream) => {
        stream.getTracks().forEach((t) => t.stop());
        refreshDevices();
      })
      .catch(() =>
        setDeviceError("Audio access was blocked, so only the system default is available."),
      );
  }, [refreshDevices]);

  // Keyboard media keys and the system's "now playing" card.
  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: current.title,
      artist: current.artist,
      album: current.album,
      artwork: [{ src: current.cover, sizes: "640x640", type: "image/webp" }],
    });
    navigator.mediaSession.setActionHandler("play", toggle);
    navigator.mediaSession.setActionHandler("pause", toggle);
    navigator.mediaSession.setActionHandler("nexttrack", next);
    navigator.mediaSession.setActionHandler("previoustrack", previous);
  }, [current, toggle, next, previous]);

  const upNext = useMemo(
    () =>
      upcomingTrackIds(queue, currentId, repeat === "one" ? "off" : repeat)
        .map((id) => TRACKS_BY_ID.get(id))
        .filter((t): t is Track => t !== undefined),
    [queue, currentId, repeat],
  );

  const value: PlayerValue = {
    current,
    isPlaying,
    currentTime,
    duration,
    volume,
    muted,
    shuffle,
    repeat,
    liked,
    recent,
    upNext,
    error,
    devices,
    deviceId,
    canChooseDevice,
    deviceNamesHidden,
    deviceError,
    playTrack,
    toggle,
    next,
    previous,
    seek,
    skip,
    setVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
    toggleLike,
    chooseDevice,
    revealDeviceNames,
    refreshDevices,
  };

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}
