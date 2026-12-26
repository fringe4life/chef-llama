import { makeCloudflareAdapter } from '@alchemy.run/frontend-frameworks/sveltekit/cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';
import stylex from '@stylexjs/unplugin';
import { varlockSvelteKitCloudflarePlugin } from '@varlock/cloudflare-integration/sveltekit';
import { CLOUDFLARE_SSR_ENTRY_CODE } from '@varlock/cloudflare-integration/ssr-entry-code';
import { Features } from 'lightningcss';
import { defineConfig } from 'vite';

const lightningcssOptions = {
	exclude: Features.LightDark
};

function injectAlchemyVarlockLoader() {
	return {
		name: 'chef-varlock-alchemy-loader',
		enforce: 'post' as const,
		transform(code: string, id: string) {
			if (!id.includes('varlock-ssr-init')) return;
			if (code.includes('__VARLOCK_ENV')) return;
			const needle = "import { initVarlockRuntime } from 'varlock/init';";
			if (!code.includes(needle)) return;
			return code.replace(needle, `${CLOUDFLARE_SSR_ENTRY_CODE}\n${needle}`);
		}
	};
}

export default defineConfig({
	css: {
		transformer: 'lightningcss',
		lightningcss: lightningcssOptions
	},
	plugins: [
		...varlockSvelteKitCloudflarePlugin(),
		injectAlchemyVarlockLoader(),
		sveltekit({
			adapter: makeCloudflareAdapter()
		}),
		{
			...stylex.vite({
				useCSSLayers: { before: ['reset', 'base'] },
				lightningcssOptions
			}),
			enforce: undefined
		}
	]
});
