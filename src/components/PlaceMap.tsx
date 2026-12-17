import { LngLatBounds, Map as MapGL, Marker, setWorkerUrl } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import { createSignal, onSettled, Show } from "solid-js";
import { categories, places } from "#/data/places";
import { ui } from "#/lib/i18n";
import { pinEl } from "#/lib/pin";
import "maplibre-gl/dist/maplibre-gl.css";

// MapLibre 6 cannot find its worker inside a bundle without this.
setWorkerUrl(workerUrl);

export default function PlaceMap() {
	let box!: HTMLDivElement;
	const [failed, setFailed] = createSignal(false);

	// Creating the map throws without WebGL; the Errored boundary around this component shows the message.
	onSettled(() => {
		const bounds = new LngLatBounds();
		for (const p of places) bounds.extend([p.lng, p.lat]);
		const map = new MapGL({
			container: box,
			style: "https://tiles.openfreemap.org/styles/liberty",
			bounds,
			fitBoundsOptions: { padding: 40 },
		});
		let loaded = false;
		map.on("load", () => {
			loaded = true;
			setFailed(false);
		});
		// After the first load, a missing tile is not worth hiding the map for.
		map.on("error", () => {
			if (!loaded) setFailed(true);
		});
		for (const p of places) {
			new Marker({ element: pinEl(p, false, categories) })
				.setLngLat([p.lng, p.lat])
				.addTo(map);
		}
		return () => map.remove();
	});

	return (
		<>
			<Show when={failed()}>
				<p class="p-4">{ui.en.mapUnavailable}</p>
			</Show>
			<div
				ref={(el) => {
					box = el;
				}}
				class="h-[50vh]"
			/>
		</>
	);
}
