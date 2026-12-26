import { describe, expect, test } from 'vitest';
import {
	bindingsFromVarlockEnvBlob,
	CF_SECRET_MAX_BYTES,
	chunkVarlockEnvBlob
} from '../scripts/lib/varlock-worker-bindings.ts';

describe('varlock worker bindings', () => {
	test('keeps a small blob on a single __VARLOCK_ENV secret', () => {
		const json = '{"config":{"APP_ENV":{"value":"dev"}}}';
		expect(bindingsFromVarlockEnvBlob(json)).toEqual({ __VARLOCK_ENV: json });
	});

	test('chunks a blob that exceeds the Cloudflare secret size', () => {
		const json = 'x'.repeat(CF_SECRET_MAX_BYTES + 10);
		const bindings = bindingsFromVarlockEnvBlob(json);
		expect(bindings.__VARLOCK_ENV).toBeUndefined();
		expect(bindings.__VARLOCK_ENV_CHUNKS).toBe('2');
		expect((bindings.__VARLOCK_ENV_0 ?? '') + (bindings.__VARLOCK_ENV_1 ?? '')).toBe(json);
		expect(chunkVarlockEnvBlob(json).every((chunk) => chunk.length <= CF_SECRET_MAX_BYTES)).toBe(
			true
		);
	});
});
