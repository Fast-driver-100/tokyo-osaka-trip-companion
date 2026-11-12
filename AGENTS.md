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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Keep hardcoded briefing content and area ordering in `src/data/cities.ts`; this makes editor notes editable beside the existing city data.
- Generate itineraries through pure browser-safe functions in `src/lib/itinerary.ts`; this keeps scheduling rules testable without services.
- Let AppShell detect briefing routes and omit shared navigation there; the root still renders every child through Outlet and preserves SavedContext.
- Read browser persistence after hydration through guarded storage helpers; never overwrite stored state before restoration completes.
- Persist itinerary place IDs and a saved-list snapshot independently of SavedContext; explicit regeneration preserves user edits when hearts change.
- Store itinerary stay overrides by place ID and the stepper-touched flag alongside settings; regeneration resets overrides while preserving explicitly selected day counts.
- Centralize outbound URLs and optional analytics configuration; initialize browser tracking only after mount and use TanStack head metadata instead of an unused index.html.
- Keep recommended courses in `src/data/courses.ts` as references to existing places; unmatched name refs are skipped, never invented.
- Keep the saved context identity in a separate non-component module; Fast Refresh must not disconnect existing providers from refreshed consumers.
- Keep supplied accommodation content in typed constants in `src/data/osakaStay.ts`, selection rules in browser-safe `src/lib/stay.ts`, and accommodation outbound links in one config constant; this separates verbatim editorial data from testable recommendations.
- Detect first-time landing after hydration using guarded storage reads and preserve the existing home for returning visitors; this prevents storage access during SSR and keeps navigation available after introduction.
- Keep shopping-list content and non-street shopping spots in `src/data/osakaShopping.ts`; the shopping checklist uses its own storage key, separate from saved places.
