import { Errored, For, Loading, lazy } from "solid-js";
import { places } from "#/data/places";
import { ui } from "#/lib/i18n";

// Its own chunk, so MapLibre stays off the first screen.
const PlaceMap = lazy(() => import("#/components/PlaceMap"));

export default function Home() {
	const mapFailed = <p class="p-4">{ui.en.mapUnavailable}</p>;
	return (
		<main>
			<h1 class="p-4 text-xl font-bold">{ui.en.title}</h1>
			<p class="px-4 text-sm text-stone-600">{ui.en.sample}</p>
			<Errored fallback={mapFailed}>
				<Loading fallback={<div class="h-[50vh]" />}>
					<PlaceMap />
				</Loading>
			</Errored>
			<ul class="divide-y divide-stone-200">
				<For each={places}>
					{(p) => (
						<li>
							<a class="block p-4" href={`/places/${p.id}`}>
								{p.name.en}
							</a>
						</li>
					)}
				</For>
			</ul>
		</main>
	);
}
