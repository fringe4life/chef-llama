import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';

const root = process.cwd();

function read(rel: string) {
	return readFileSync(join(root, rel), 'utf8');
}

describe('env wiring', () => {
	test('vite uses Varlock Cloudflare plugin and Alchemy adapter', () => {
		const vite = read('vite.config.ts');
		expect(vite).toContain('varlockSvelteKitCloudflarePlugin');
		expect(vite).toContain('@varlock/cloudflare-integration/sveltekit');
		expect(vite).toContain('CLOUDFLARE_SSR_ENTRY_CODE');
		expect(vite).toContain('makeCloudflareAdapter');
		expect(vite).not.toContain('@sveltejs/adapter-cloudflare');
	});

	test('alchemy binds redacted Varlock worker secrets', () => {
		const alchemy = read('alchemy.run.ts');
		expect(alchemy).toContain('Cloudflare.Website.SvelteKit');
		expect(alchemy).toContain('Config.Redacted');
		expect(alchemy).toContain('applyVarlockWorkerEnv');
		expect(alchemy).toContain('cache: { enabled: true }');
	});

	test('app layout reads Varlock ENV and not SvelteKit env modules', () => {
		const layout = read('src/routes/+layout.ts');
		expect(layout).toContain("from 'varlock/env'");
		expect(layout).toContain('ENV.APP_ENV');
		expect(layout).not.toContain('$app/env');
		expect(layout).not.toContain('$env/');
	});

	test('package pins Varlock and drops adapter-cloudflare', () => {
		const pkg = JSON.parse(read('package.json')) as {
			dependencies: Record<string, string>;
			devDependencies: Record<string, string>;
		};
		expect(pkg.dependencies.varlock).toBe('1.26.0');
		expect(pkg.dependencies['@varlock/infisical-plugin']).toBe('2.1.3');
		expect(pkg.dependencies['@varlock/cloudflare-integration']).toBe('1.6.5');
		expect(pkg.devDependencies['@varlock/vite-integration']).toBe('1.5.7');
		expect(pkg.devDependencies['@sveltejs/adapter-cloudflare']).toBeUndefined();
	});
});
