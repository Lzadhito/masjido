import { ui } from "#/lib/i18n";

export default function NotFound() {
	return (
		<main class="p-4">
			<h1 class="text-xl font-bold">Page not found</h1>
			<a class="underline" href="/">
				{ui.en.back}
			</a>
		</main>
	);
}
