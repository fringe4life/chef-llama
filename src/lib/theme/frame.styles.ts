import * as stylex from '@stylexjs/stylex';
import { space } from './tokens.stylex.ts';

export const frame = stylex.create({
	root: {
		inlineSize: '100%',
		maxInlineSize: `calc(${space['--page-measure']} + var(--space-page) * 2)`,
		marginInline: 'auto',
		paddingInline: 'var(--space-page)'
	}
});
