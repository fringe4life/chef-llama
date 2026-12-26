import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

export const CF_SECRET_MAX_BYTES = 5120;

export type VarlockWorkerBindings = Record<string, string>;

export function chunkVarlockEnvBlob(json: string, maxBytes = CF_SECRET_MAX_BYTES): string[] {
	const chunks: string[] = [];
	let current = '';
	let currentBytes = 0;
	for (const char of json) {
		const charBytes = new TextEncoder().encode(char).byteLength;
		if (currentBytes + charBytes > maxBytes && current) {
			chunks.push(current);
			current = '';
			currentBytes = 0;
		}
		current += char;
		currentBytes += charBytes;
	}
	if (current) chunks.push(current);
	return chunks;
}

export function bindingsFromVarlockEnvBlob(json: string): VarlockWorkerBindings {
	if (new TextEncoder().encode(json).byteLength <= CF_SECRET_MAX_BYTES) {
		return { __VARLOCK_ENV: json };
	}
	const chunks = chunkVarlockEnvBlob(json);
	const bindings: VarlockWorkerBindings = {
		__VARLOCK_ENV_CHUNKS: String(chunks.length)
	};
	for (let i = 0; i < chunks.length; i++) {
		bindings[`__VARLOCK_ENV_${i}`] = chunks[i] ?? '';
	}
	return bindings;
}

function loadVarlockEnvBlob(cwd = process.cwd()): string {
	const bin = join(cwd, 'node_modules/.bin/varlock');
	return execFileSync(bin, ['load', '--format', 'json-full', '--compact'], {
		cwd,
		encoding: 'utf8',
		stdio: ['ignore', 'pipe', 'inherit']
	}).trim();
}

export function applyVarlockWorkerEnv(cwd = process.cwd()): VarlockWorkerBindings {
	const bindings = bindingsFromVarlockEnvBlob(loadVarlockEnvBlob(cwd));
	for (const [key, value] of Object.entries(bindings)) {
		process.env[key] = value;
	}
	return bindings;
}
