import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const tokens = readFileSync(join(root, 'src/lib/theme/tokens.stylex.ts'), 'utf8');
const motion = readFileSync(join(root, 'src/lib/theme/motion.stylex.ts'), 'utf8');
const type = readFileSync(join(root, 'src/lib/theme/typography.styles.ts'), 'utf8');
const manifest = JSON.parse(readFileSync(join(root, 'typography.manifest.json'), 'utf8'));

describe('Saffron tokens', () => {
	it('declares the Saffron light-dark colour pairs', () => {
		expect(tokens).toContain(
			"'--background': 'light-dark(oklch(95.8% 0.024 95), oklch(0.185 0.018 70))'"
		);
		expect(tokens).toContain(
			"'--primary': 'light-dark(oklch(81.2% 0.160 82), oklch(0.845 0.160 84))'"
		);
		expect(tokens).toContain(
			"'--chart-rim': 'color-mix(in oklab, var(--foreground) 40%, var(--background))'"
		);
	});

	it('keeps Georgia first and Gelasio next on the display stack', () => {
		expect(tokens).toContain("'--font-display': 'Georgia, Gelasio, \"Times New Roman\", serif'");
		expect(tokens).toContain('Ubuntu');
		expect(tokens).toContain('Source Code Pro');
	});
});

describe('typography variants', () => {
	it('exports the closed set of fourteen variants', () => {
		const keys = Object.keys(manifest.variants);
		expect(keys).toHaveLength(14);
		for (const key of keys) {
			expect(type).toContain(`${key}:`);
		}
	});
});

describe('motion tokens', () => {
	it('declares six linear() easings and four durations', () => {
		expect(motion).toContain("'--ease-arrive':");
		expect(motion).toContain("'--ease-depart':");
		expect(motion).toContain("'--ease-glide':");
		expect(motion).toContain("'--ease-squish':");
		expect(motion).toContain("'--ease-anticipate':");
		expect(motion).toContain("'--ease-linear': 'linear(0, 1)'");
		expect(motion).toContain("'--duration-tick': '100ms'");
		expect(motion).toContain("'--duration-quick': '160ms'");
		expect(motion).toContain("'--duration-base': '250ms'");
		expect(motion).toContain("'--duration-slow': '400ms'");
	});
});
