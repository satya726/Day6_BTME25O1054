import { cn } from "@/lib/utils";

/** Little bouncing bars shown next to the song that is playing. */
export function Equalizer({ playing, className }: { playing: boolean; className?: string }) {
  return (
    <span aria-hidden className={cn("inline-flex h-3.5 items-end gap-0.5", className)}>
      {[0, 0.25, 0.5].map((delay) => (
        <span
          key={delay}
          className={cn("w-0.5 rounded-full bg-primary", playing ? "equalizer-bar h-full" : "h-1")}
          style={playing ? { animationDelay: `${delay}s` } : undefined}
        />
      ))}
    </span>
  );
}
