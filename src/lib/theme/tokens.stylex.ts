import * as stylex from '@stylexjs/stylex';

export const colors = stylex.defineVars({
	'--background': 'light-dark(oklch(95.8% 0.024 95), oklch(0.185 0.018 70))',
	'--foreground': 'light-dark(oklch(25.5% 0.055 62), oklch(0.945 0.022 92))',
	'--card': 'light-dark(oklch(98.5% 0.014 95), oklch(0.235 0.020 70))',
	'--card-foreground': 'var(--foreground)',
	'--popover': 'var(--card)',
	'--popover-foreground': 'var(--card-foreground)',
	'--muted': 'light-dark(oklch(92.6% 0.045 90), oklch(0.265 0.024 72))',
	'--muted-foreground': 'light-dark(oklch(46.5% 0.045 64), oklch(0.745 0.028 88))',
	'--border': 'light-dark(oklch(88.5% 0.032 82), oklch(0.330 0.022 72))',
	'--input': 'light-dark(oklch(86.5% 0.034 82), oklch(0.350 0.024 72))',
	'--primary': 'light-dark(oklch(81.2% 0.160 82), oklch(0.845 0.160 84))',
	'--primary-foreground': 'light-dark(oklch(23.5% 0.048 70), oklch(0.210 0.045 70))',
	'--secondary': 'light-dark(oklch(93% 0.055 88), oklch(0.270 0.026 72))',
	'--secondary-foreground': 'var(--foreground)',
	'--accent': 'light-dark(oklch(54.5% 0.150 140), oklch(0.800 0.125 140))',
	'--accent-foreground': 'light-dark(oklch(98.5% 0.012 140), oklch(0.200 0.045 140))',
	'--ring': 'light-dark(oklch(50% 0.110 65), oklch(0.845 0.160 84))',
	'--destructive': 'light-dark(oklch(45% 0.165 20), oklch(0.640 0.155 20))',
	'--destructive-foreground': 'light-dark(oklch(98.5% 0.014 95), oklch(0.190 0.045 20))',
	'--chart-gift': 'light-dark(oklch(54.5% 0.150 140), oklch(0.800 0.125 140))',
	'--chart-credit': 'light-dark(oklch(43% 0.150 15), oklch(0.560 0.135 15))',
	'--chart-gift-wash': 'color-mix(in oklab, var(--chart-gift) 45%, var(--background))',
	'--chart-credit-wash': 'color-mix(in oklab, var(--chart-credit) 45%, var(--background))',
	'--chart-gift-ink': 'color-mix(in oklab, var(--chart-gift) 70%, var(--foreground))',
	'--chart-credit-ink': 'color-mix(in oklab, var(--chart-credit) 70%, var(--foreground))',
	'--chart-rim': 'color-mix(in oklab, var(--foreground) 40%, var(--background))',
	'--rule': 'var(--border)',
	'--rule-sum': 'color-mix(in oklab, var(--primary) 62%, var(--foreground))',
	'--rule-edge': 'color-mix(in oklab, var(--foreground) 58%, var(--background))'
});

export const radius = stylex.defineVars({
	'--radius': '0.5rem',
	'--radius-sm': 'calc(var(--radius) * 0.5)',
	'--radius-md': 'var(--radius)',
	'--radius-lg': 'calc(var(--radius) * 1.5)',
	'--radius-xl': 'calc(var(--radius) * 2)'
});

export const fonts = stylex.defineVars({
	'--font-display': 'Georgia, Gelasio, "Times New Roman", serif',
	'--font-sans':
		'Seravek, "Gill Sans Nova", Ubuntu, Calibri, "Noto Sans", "DejaVu Sans", source-sans-pro, sans-serif',
	'--font-mono':
		'ui-monospace, "Cascadia Code", "Source Code Pro", Menlo, Consolas, "DejaVu Sans Mono", monospace',
	'--font-base': '1rem',
	'--text-2xs': 'calc(var(--font-base) * 0.625)',
	'--text-xs': 'calc(var(--font-base) * 0.75)',
	'--text-sm': 'calc(var(--font-base) * 0.875)',
	'--text-base': 'calc(var(--font-base) * 1)',
	'--text-lg': 'calc(var(--font-base) * 1.125)',
	'--text-xl': 'calc(var(--font-base) * 1.5)',
	'--text-2xl': 'calc(var(--font-base) * 1.875)',
	'--text-4xl': 'calc(var(--font-base) * 2.5)',
	'--font-weight-regular': '400',
	'--font-weight-bold': '700',
	'--tracking-tight': '-0.01em',
	'--tracking-display': '-0.02em',
	'--tracking-caps': '0.14em',
	'--tracking-zero': '0px',
	'--leading-solid': '100%',
	'--leading-tight': '120%',
	'--leading-ui': '145%',
	'--leading-body': '155%'
});

export const space = stylex.defineVars({
	'--spacing': '0.25rem',
	'--space-1': 'calc(var(--spacing) * 1)',
	'--space-2': 'calc(var(--spacing) * 2)',
	'--space-3': 'calc(var(--spacing) * 3)',
	'--space-4': 'calc(var(--spacing) * 4)',
	'--space-5': 'calc(var(--spacing) * 5)',
	'--space-6': 'calc(var(--spacing) * 6)',
	'--space-7': 'calc(var(--spacing) * 7)',
	'--space-8': 'calc(var(--spacing) * 8)',
	'--space-9': 'calc(var(--spacing) * 9)',
	'--space-10': 'calc(var(--spacing) * 10)',
	'--space-11': 'calc(var(--spacing) * 11)',
	'--space-12': 'calc(var(--spacing) * 12)',
	'--space-13': 'calc(var(--spacing) * 13)',
	'--space-14': 'calc(var(--spacing) * 14)',
	'--space-15': 'calc(var(--spacing) * 15)',
	'--space-16': 'calc(var(--spacing) * 16)',
	'--space-17': 'calc(var(--spacing) * 17)',
	'--space-18': 'calc(var(--spacing) * 18)',
	'--space-19': 'calc(var(--spacing) * 19)',
	'--space-20': 'calc(var(--spacing) * 20)',
	'--page-measure': '72rem'
});

export const borders = stylex.defineVars({
	'--border-width-thin': '1px',
	'--border-width-medium': '2px',
	'--border-width-thick': '3px'
});
