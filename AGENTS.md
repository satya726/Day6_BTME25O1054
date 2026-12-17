<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Songs, playlists and lyrics live in `src/lib/music/library.ts`; playback rules (next/previous, shuffle, lyric timing, search) are pure functions in `src/lib/music/player-logic.ts` with tests in `src/test/`. Why: the rules stay testable without a browser or audio.
- All playback state goes through `PlayerProvider` (`src/components/player/player-context.tsx`), which owns the single audio element. Why: two audio elements would play over each other.
- Audio and cover art are CDN assets referenced through `*.asset.json` pointers in `src/assets/`, never committed as media files. Why: keeps the repo small.
- The app is dark-only: colours come from the tokens in `src/styles.css`; no light theme or hard-coded colour classes. Why: the look is black and orange by design.
