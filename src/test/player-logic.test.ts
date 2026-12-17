import { describe, expect, it } from "vitest";

import {
  activeLyricIndex,
  buildQueue,
  formatTime,
  nextTrackId,
  previousTrackId,
  pushRecent,
  upcomingTrackIds,
} from "@/lib/music/player-logic";

const queue = ["a", "b", "c"];

describe("next song in playlist", () => {
  it("moves to the following song", () => {
    expect(nextTrackId(queue, "a", "off")).toBe("b");
  });
  it("stops after the last song unless the playlist repeats", () => {
    expect(nextTrackId(queue, "c", "off")).toBeNull();
    expect(nextTrackId(queue, "c", "all")).toBe("a");
  });
  it("lists what is coming up after the current song", () => {
    expect(upcomingTrackIds(queue, "a", "off")).toEqual(["b", "c"]);
    expect(upcomingTrackIds(queue, "b", "all")).toEqual(["c", "a"]);
  });
});

describe("previous song", () => {
  it("goes back one song and stays on the first", () => {
    expect(previousTrackId(queue, "b", "off")).toBe("a");
    expect(previousTrackId(queue, "a", "off")).toBe("a");
    expect(previousTrackId(queue, "a", "all")).toBe("c");
  });
});

describe("shuffle", () => {
  it("keeps the chosen song first and every song exactly once", () => {
    const shuffled = buildQueue(["a", "b", "c", "d"], "c", true, () => 0);
    expect(shuffled[0]).toBe("c");
    expect([...shuffled].sort()).toEqual(["a", "b", "c", "d"]);
  });
  it("keeps the playlist order when shuffle is off", () => {
    expect(buildQueue(queue, "b", false)).toEqual(queue);
  });
});

describe("lyrics", () => {
  const lines = [
    { time: 5, text: "one" },
    { time: 10, text: "two" },
  ];
  it("highlights the line being sung", () => {
    expect(activeLyricIndex(lines, 2)).toBe(-1);
    expect(activeLyricIndex(lines, 5)).toBe(0);
    expect(activeLyricIndex(lines, 30)).toBe(1);
  });
});

describe("recently played", () => {
  it("puts the newest song first without duplicates", () => {
    expect(pushRecent(["a", "b"], "b")).toEqual(["b", "a"]);
  });
});

describe("formatTime", () => {
  it("shows minutes and padded seconds", () => {
    expect(formatTime(75)).toBe("1:15");
    expect(formatTime(Number.NaN)).toBe("0:00");
  });
});
