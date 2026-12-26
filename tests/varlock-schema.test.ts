import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';

const root = process.cwd();
const varlockBin = join(root, 'node_modules/.bin/varlock');

function loadJson(env: Record<string, string | undefined>) {
	const merged = { ...process.env, ...env };
	delete merged.INFISICAL_CLIENT_ID;
	delete merged.INFISICAL_CLIENT_SECRET;
	delete merged.INFISICAL_IDENTITY_ID;
	for (const [key, value] of Object.entries(env)) {
		if (value === undefined) delete merged[key];
		else merged[key] = value;
	}
	const stdout = execFileSync(varlockBin, ['load', '--format', 'json'], {
		cwd: root,
		encoding: 'utf8',
		env: merged
	});
	return JSON.parse(stdout) as Record<string, unknown>;
}

describe('varlock schema', () => {
	test('schema names Infisical US, project id, and settled environments', () => {
		const schema = readFileSync(join(root, '.env.schema'), 'utf8');
		const overlay = readFileSync(join(root, '.env.infisical'), 'utf8');
		expect(schema).toContain('@plugin(@varlock/infisical-plugin)');
		expect(schema).toContain('APP_ENV=dev');
		expect(overlay).toContain('projectId=7c9492d4-b6bb-42b9-a883-b506dbf82133');
		expect(overlay).toContain('siteUrl=https://app.infisical.com');
		expect(schema).toContain('enum(dev, staging, prod)');
	});

	test('loads offline with APP_ENV=dev and no Infisical credentials', () => {
		const loaded = loadJson({ APP_ENV: 'dev' });
		expect(loaded.APP_ENV).toBe('dev');
		expect(loaded.INFISICAL_ENVIRONMENT).toBe('dev');
	});

	test('maps prod to Infisical prod and leaves preview unmapped', () => {
		expect(loadJson({ APP_ENV: 'prod' }).INFISICAL_ENVIRONMENT).toBe('prod');
		expect(loadJson({ APP_ENV: 'preview' }).INFISICAL_ENVIRONMENT).toBeUndefined();
	});

	test('does not import Infisical when preview has credentials but no slug', () => {
		const loaded = loadJson({
			APP_ENV: 'preview',
			INFISICAL_CLIENT_ID: 'offline-client',
			INFISICAL_CLIENT_SECRET: 'offline-secret-value'
		});
		expect(loaded.APP_ENV).toBe('preview');
		expect(loaded.INFISICAL_ENVIRONMENT).toBeUndefined();
	});
});
