<script lang="ts">
	import { stylexDevRuntime } from '#lib/theme/stylex-dev-runtime.hazardous.svelte';
	import '#lib/theme/tokens.css';
	import '#lib/theme/tokens.stylex.ts';
	import '#lib/theme/motion.stylex.ts';
	import '#lib/theme/typography.styles.ts';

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

{@render children()}
