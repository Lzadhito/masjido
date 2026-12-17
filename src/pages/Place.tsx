import { useParams } from "@solidjs/router";
import { Show } from "solid-js";
import { places } from "#/data/places";
import { ui } from "#/lib/i18n";

export default function Place() {
	const params = useParams();
	const place = () => places.find((p) => p.id === params.id);
	return (
		<main class="p-4">
			<a class="underline" href="/">
				{ui.en.back}
			</a>
			<Show when={place()} fallback={<p class="mt-4">{ui.en.notFound}</p>}>
				{(p) => (
					<>
						<h1 class="mt-4 text-xl font-bold">{p().name.en}</h1>
						<p>{p().address.en}</p>
					</>
				)}
			</Show>
		</main>
	);
}
