export function stylexDevRuntime() {
	$effect(() => {
		void import('virtual:stylex:runtime');
	});
}
