# Save on the cached recipe page: a remote `form()` that posts to `/saved`

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/caching.md#save-on-the-cached-recipe-page-a-remote-form-that-posts-to-saved](../caching.md#save-on-the-cached-recipe-page-a-remote-form-that-posts-to-saved)

## Decision

- **Save is a SvelteKit remote function `form()`** (`saveRecipe` in `src/lib/saves.remote.ts`), not a plain form action. Remote functions are still behind `experimental.remoteFunctions: true` on the `sveltekit()` Vite plugin in Kit 3.2, so pin Kit exactly (see [ci.md](../ci.md#dependencies)).
- **Where `form()` POSTs** (read in the SvelteKit 3.2.0 source and checked with a box build on 16 Nov 2026 NZDT):
  - **Without JS** (our case, `csr = false`): the server renders `action="?/remote=<id>"`, a *relative* URL, so the browser POSTs to **the current page**, i.e. `/recipes/<slug>?/remote=<id>`. Any page route handles a `?/remote=` POST before its own actions.
  - **With JS** (enhanced, on `(app)` pages): the client `fetch`es the generated endpoint **`/_app/remote/<id>`**.
- **Keep the POST off `/recipes/*`:** the recipe page overrides the action with an absolute `(app)` path, `action={'/saved' + saveRecipe.action}`, which renders `action="/saved?/remote=<id>"`. `/saved` is a signed-in, `private, no-store` page route. The box build confirmed the rendered HTML, 0 `<script>` tags, a `303` from `/saved?/remote=…`, and a `403` for a cross-origin POST (Kit's form Origin check).
- **Markup on the cached page** (identical for every visitor, so cache-safe):
  ```svelte
  <form {...saveRecipe} action={`/saved${saveRecipe.action}`}>
    <input {...saveRecipe.fields.slug.as('hidden', recipe.slug)} />
    <input {...saveRecipe.fields.redirectTo.as('hidden', `/recipes/${recipe.slug}`)} />
    <button>Save</button>
  </form>
  ```
  In Kit 3 every field must come from `form.fields.<name>.as(...)`; a plain `<input name="slug">` is rejected (`form_field_unbound`). The rendered field names carry the remote id (for example `slug/<id>/saveRecipe`).
- **Cache safety:**
  - `csr = false` still ships 0 JS. The form is a plain progressive `<form method="POST">`; the enhancement attachment never runs.
  - The button always says **Save**, never "Saved". No session read, no `Vary: Cookie`, no per-user HTML. The synthetic check's "same body with and without a session cookie" rule still holds.
  - Workers Cache stores only GET responses, so a POST never writes to or reads from the cached page.
  - The remote id is a build hash. The cache is per Worker version (cold on each deploy), so cached HTML always carries the id of the build serving it. If a stale page ever posts an old id, Kit answers `405` (no remote found); the handler never runs.
- **What if the action fell back to the recipe URL** (the `action` override missing)? The no-JS POST would hit `/recipes/<slug>?/remote=<id>` and run the remote function inside the recipe route. That bypasses the cache (POST), so nothing cached is harmed, but it puts a POST on the public route, and if the function returned instead of redirecting, Kit would re-render the recipe page for that user. Two guards: the remote function **always ends in `redirect(303, …)`**, and WAF **W2** blocks every non-GET/HEAD/OPTIONS method on `/recipes/*` (see [security.md](../security.md#rate-limiting)), so the mistake fails closed with a 403. The route-contract test asserts the rendered action starts with `/saved?/remote=` (see [tests.md](../tests.md#playwright)).
- **Flow:**
  - Signed in: write the save (Saved DO plus save ledger, see [data.md](../data.md)), then `redirect(303, '/saved?added=<slug>')`. `/saved` (private) can say "Saved".
  - Signed out: `redirect(303, signInUrl('/saved?pending=<slug>'))`. After sign-in, `/saved?pending=<slug>` shows a "Save this recipe?" card with the same `saveRecipe` form (JS-enhanced there). No GET ever mutates.
  - Where the user came from is the hidden `redirectTo` field (static per recipe, so cache-safe; `redirectFromRequest` reads it, with a same-origin `Referer` only as a fallback). It travels as `/saved?added=<slug>&redirectTo=<path>` or inside the `pending` URL, so `/saved` can offer "Back to the recipe". Everything goes through the shared redirect helpers (see [auth.md](../auth.md#post-login-redirect-redirectto)).
- Rate limit: the Save binding is keyed on `userId` inside the remote function, so it applies whichever path the POST arrives on (`/saved?/remote=` or `/_app/remote/`). See [security.md](../security.md#rate-limiting).
