import adapter from '@sveltejs/adapter-cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';
import stylex from '@stylexjs/unplugin';
import { Features } from 'lightningcss';
import { defineConfig } from 'vite';

const lightningcssOptions = {
	exclude: Features.LightDark
};

export default defineConfig({
	css: {
		transformer: 'lightningcss',
		lightningcss: lightningcssOptions
	},
	plugins: [
		sveltekit({
			adapter: adapter()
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
