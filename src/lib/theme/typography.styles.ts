import * as stylex from '@stylexjs/stylex';
import { fonts } from './tokens.stylex.ts';

export const typography = stylex.create({
	ui: {
		fontFamily: fonts['--font-sans'],
		fontSize: fonts['--text-xs'],
		fontWeight: fonts['--font-weight-regular'],
		lineHeight: fonts['--leading-ui'],
		letterSpacing: fonts['--tracking-zero'],
		fontSynthesis: 'none'
	},
	uiStrong: {
		fontFamily: fonts['--font-sans'],
		fontSize: fonts['--text-xs'],
		fontWeight: fonts['--font-weight-bold'],
		lineHeight: fonts['--leading-ui'],
		letterSpacing: fonts['--tracking-zero'],
		fontSynthesis: 'none'
	},
	prose: {
		fontFamily: fonts['--font-sans'],
		fontSize: fonts['--text-sm'],
		fontWeight: fonts['--font-weight-regular'],
		lineHeight: fonts['--leading-body'],
		letterSpacing: fonts['--tracking-zero'],
		fontSynthesis: 'none'
	},
	chrome: {
		fontFamily: fonts['--font-sans'],
		fontSize: fonts['--text-sm'],
		fontWeight: fonts['--font-weight-bold'],
		lineHeight: fonts['--leading-ui'],
		letterSpacing: fonts['--tracking-zero'],
		fontSynthesis: 'none'
	},
	caps: {
		fontFamily: fonts['--font-mono'],
		fontSize: fonts['--text-2xs'],
		fontWeight: fonts['--font-weight-regular'],
		lineHeight: fonts['--leading-ui'],
		letterSpacing: fonts['--tracking-caps'],
		fontSynthesis: 'none'
	},
	figure: {
		fontFamily: fonts['--font-mono'],
		fontSize: fonts['--text-xs'],
		fontWeight: fonts['--font-weight-regular'],
		lineHeight: fonts['--leading-ui'],
		letterSpacing: fonts['--tracking-zero'],
		fontSynthesis: 'none'
	},
	figureMeta: {
		fontFamily: fonts['--font-mono'],
		fontSize: fonts['--text-xs'],
		fontWeight: fonts['--font-weight-regular'],
		lineHeight: fonts['--leading-tight'],
		letterSpacing: fonts['--tracking-display'],
		fontSynthesis: 'none'
	},
	heading: {
		fontFamily: fonts['--font-sans'],
		fontSize: fonts['--text-base'],
		fontWeight: fonts['--font-weight-bold'],
		lineHeight: fonts['--leading-body'],
		letterSpacing: fonts['--tracking-tight'],
		fontSynthesis: 'none'
	},
	pageTitle: {
		fontFamily: fonts['--font-sans'],
		fontSize: fonts['--text-xl'],
		fontWeight: fonts['--font-weight-bold'],
		lineHeight: fonts['--leading-tight'],
		letterSpacing: fonts['--tracking-display'],
		fontSynthesis: 'none'
	},
	wordmark: {
		fontFamily: fonts['--font-display'],
		fontSize: fonts['--text-xl'],
		fontWeight: fonts['--font-weight-regular'],
		lineHeight: fonts['--leading-solid'],
		letterSpacing: fonts['--tracking-display'],
		fontSynthesis: 'none'
	},
	dishName: {
		fontFamily: fonts['--font-display'],
		fontSize: {
			default: fonts['--text-xl'],
			'@container card (inline-size >= 780px)': fonts['--text-2xl']
		},
		fontWeight: fonts['--font-weight-bold'],
		lineHeight: fonts['--leading-tight'],
		letterSpacing: fonts['--tracking-tight'],
		fontSynthesis: 'none'
	},
	rank: {
		fontFamily: fonts['--font-mono'],
		fontSize: {
			default: fonts['--text-xl'],
			'@container card (inline-size <= 379px)': fonts['--text-lg']
		},
		fontWeight: fonts['--font-weight-regular'],
		lineHeight: fonts['--leading-solid'],
		letterSpacing: fonts['--tracking-zero'],
		fontSynthesis: 'none'
	},
	price: {
		fontFamily: fonts['--font-mono'],
		fontSize: fonts['--text-2xl'],
		fontWeight: fonts['--font-weight-regular'],
		lineHeight: fonts['--leading-solid'],
		letterSpacing: fonts['--tracking-display'],
		fontSynthesis: 'none'
	},
	hero: {
		fontFamily: fonts['--font-display'],
		fontSize: fonts['--text-4xl'],
		fontWeight: fonts['--font-weight-bold'],
		lineHeight: fonts['--leading-tight'],
		letterSpacing: fonts['--tracking-display'],
		fontSynthesis: 'none'
	}
});
