<script lang="ts">
	import * as stylex from '@stylexjs/stylex';
	import { colors, space } from '#lib/theme/tokens.stylex.ts';
	import { frame } from '#lib/theme/frame.styles.ts';
	import { typography } from '#lib/theme/typography.styles.ts';

	const styles = stylex.create({
		page: {
			paddingBlock: space['--space-10']
		},
		card: {
			marginBlockStart: space['--space-6'],
			padding: space['--space-5'],
			backgroundColor: colors['--card'],
			color: colors['--card-foreground'],
			borderWidth: 'var(--border-width-thin)',
			borderStyle: 'solid',
			borderColor: colors['--border'],
			borderRadius: 'var(--radius-lg)'
		}
	});
</script>

<svelte:head>
	<title>Chef Llama</title>
</svelte:head>

<main {...stylex.attrs(frame.root, styles.page)}>
	<p {...stylex.attrs(typography.wordmark)}>Chef Llama</p>
	<h1 {...stylex.attrs(typography.hero)}>You’ve got the Pantry.</h1>
	<p {...stylex.attrs(typography.prose, styles.card)}>
		Saffron tokens, StyleX variants, and the page frame.
	</p>
</main>
