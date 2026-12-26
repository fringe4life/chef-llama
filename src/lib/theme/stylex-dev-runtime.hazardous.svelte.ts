export function stylexDevRuntime() {
	$effect(() => {
		import('virtual:stylex:runtime').catch((error: unknown) => {
			console.error(error);
		});
	});
}
