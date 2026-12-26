# StyleX dev runtime

- Status: Accepted
- Date: 2026-11-17
- Topic: [docs/theme.md#stylex-dev-runtime](../theme.md#stylex-dev-runtime)

## Decision

The official SvelteKit guide ([StyleX + SvelteKit](https://stylexjs.com/docs/learn/installation/vite/sveltekit), fetched 16 Nov 2026 NZDT) inlines `$effect` in the root layout:

```svelte
<script lang="ts">
	import favicon from '#lib/assets/favicon.svg';
	import "../app.css";
	if (import.meta.env.DEV) {
		// @ts-expect-error // Virtual modules are not typed
		$effect(() => import('virtual:stylex:runtime'))
	}

	let { children } = $props();
</script>
```

**We do not leave `$effect` in `+layout.svelte`.** `$effect` belongs in the hazardous hatch, because it is almost always misused; this official snippet is the first real use of that hatch. It must live in a **rune module** (`*.svelte.ts` / `*.svelte` / `*.svelte.js`): a plain `.ts` file is not compiled by Svelte, so `$effect` would be a syntax error. It must be **called during component initialisation** (Svelte docs: `$effect` can be used outside the top level of a component only while a parent effect is running; the layout's `<script>` setup is that context). `$effect` runs in the browser only, not during SSR, which is why the guide uses it (a top-level `import()` would also run on the server). Do not put `$effect` at module top level, and do not wrap it in `onMount`.

`src/lib/theme/stylex-dev-runtime.hazardous.svelte.ts`:

```ts
export function stylexDevRuntime() {
  $effect(() => {
    import('virtual:stylex:runtime').catch((error: unknown) => {
      console.error(error);
    });
  });
}
```

`src/routes/+layout.svelte` calls it synchronously in `<script>` (not in `onMount`, not after an `await`):

```svelte
<script lang="ts">
  import { stylexDevRuntime } from '#lib/theme/stylex-dev-runtime.hazardous.svelte';
  import '#lib/theme/tokens.css';

  if (import.meta.env.DEV) {
    stylexDevRuntime();
  }

  let { children } = $props();
</script>

<svelte:head>
  {#if import.meta.env.DEV}
    <link rel="stylesheet" href="/virtual:stylex.css" />
  {/if}
</svelte:head>
```

The `$effect` ban and the files-override are in [lint.md](../lint.md#effect-banned-escape-hatch-is-a-file-suffix). Keep the dev-only `<link rel="stylesheet" href="/virtual:stylex.css" />`.
