import * as Cloudflare from '@alchemy.run/cloudflare';
import * as Alchemy from 'alchemy';
import * as Config from 'effect/Config';
import * as Effect from 'effect/Effect';
import type * as Redacted from 'effect/Redacted';
import { applyVarlockWorkerEnv } from './scripts/lib/varlock-worker-bindings.ts';

const varlockBindings = applyVarlockWorkerEnv();

function redactedVarlockEnv() {
	const env: Record<string, Config.Config<Redacted.Redacted<string>>> = {};
	for (const key of Object.keys(varlockBindings)) {
		env[key] = Config.Redacted(key);
	}
	return env;
}

export const Website = Cloudflare.Website.SvelteKit('Website', {
	cache: { enabled: true },
	env: redactedVarlockEnv()
});

export type WebsiteEnv = Cloudflare.InferEnv<typeof Website>;

export default Alchemy.Stack(
	'chef-llama',
	{
		providers: Cloudflare.providers(),
		state: Cloudflare.state()
	},
	Effect.gen(function* () {
		const site = yield* Website;
		return { url: site.url };
	})
);
