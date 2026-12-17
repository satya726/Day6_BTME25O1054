import { Search, X } from "lucide-react";

export function TopBar({
  query,
  onQueryChange,
}: {
  query: string;
  onQueryChange: (value: string) => void;
}) {
  return (
    <header className="grid shrink-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-3 px-3 pt-3 md:grid-cols-[1fr_minmax(0,32rem)_1fr] md:px-4">
      <div className="flex items-center gap-2.5">
        <span className="flex size-10 shrink-0 items-end justify-center gap-1 rounded-full bg-surface-raised pb-3">
          <span className="h-3 w-1 rounded-full bg-gradient-primary" />
          <span className="h-4.5 w-1 rounded-full bg-gradient-primary" />
          <span className="h-3.5 w-1 rounded-full bg-gradient-primary" />
        </span>
        <span className="hidden font-display text-lg font-semibold tracking-tight sm:block">
          Ember
        </span>
      </div>
      <div className="relative">
        <Search
          aria-hidden
          className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search songs, artists or albums"
          aria-label="Search songs, artists or albums"
          className="h-11 w-full rounded-full border border-transparent bg-surface-raised pl-11 pr-11 text-sm text-foreground placeholder:text-muted-foreground transition-colors hover:border-input focus:border-primary focus:outline-hidden focus:ring-2 focus:ring-primary/30 [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => onQueryChange("")}
            className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-4" />
          </button>
        )}
      </div>
      <div className="hidden md:block" />
    </header>
  );
}
