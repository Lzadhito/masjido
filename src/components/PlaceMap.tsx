import { Map as MapGL, Marker, setWorkerUrl } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import { createEffect, createSignal, onSettled, Show } from "solid-js";
import { categories, type Place } from "#/data/places";
import type { Point } from "#/lib/geo";
import { pinEl } from "#/lib/pin";
import { t } from "#/lib/prefs";
import "maplibre-gl/dist/maplibre-gl.css";

// MapLibre 6 cannot find its worker inside a bundle without this.
setWorkerUrl(workerUrl);

/** How close a tapped pin zooms to: street level, where nearby pins separate. */
const PIN_ZOOM = 15.5;

export const MAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";

export default function PlaceMap(props: {
	places: Place[];
	selected?: string;
	onSelect: (id: string) => void;
	/** A tap on the map itself, away from any pin. */
	onClear?: () => void;
	/** Fly here when it changes (the visitor's location, or a search result). */
	focus?: Point & { pin?: boolean };
}) {
	let box!: HTMLDivElement;
	let map: MapGL | undefined;
	let markers: Marker[] = [];
	const [failed, setFailed] = createSignal(false);
	const [ready, setReady] = createSignal(false);

	// Creating the map throws without WebGL; the Errored boundary around this component shows the message.
	onSettled(() => {
		map = new MapGL({
			container: box,
			style: MAP_STYLE,
			center: [126.99, 37.54],
			zoom: 12.5,
			attributionControl: { compact: true },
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
		// Marker clicks stop at the pin element, so this only fires for the map itself.
		map.on("click", () => props.onClear?.());
		setReady(true);
		return () => map?.remove();
	});

	createEffect(
		() => [ready(), props.places, props.selected] as const,
		([isReady, list, sel]) => {
			const m = map;
			if (!isReady || !m) return;
			for (const m of markers) m.remove();
			markers = list.map((p) => {
				const el = pinEl(p, p.id === sel, categories);
				el.addEventListener("click", (e) => {
					e.stopPropagation();
					props.onSelect(p.id);
					// Zoom in on the tapped pin, a little above centre so the place card doesn't cover it.
					m.easeTo({
						center: [p.lng, p.lat],
						zoom: Math.max(m.getZoom(), PIN_ZOOM),
						offset: [0, -100],
					});
				});
				return new Marker({ element: el, anchor: "bottom" })
					.setLngLat([p.lng, p.lat])
					.addTo(m);
			});
		},
	);

	createEffect(
		() =>
			[ready(), props.focus?.lat, props.focus?.lng, props.focus?.pin] as const,
		([isReady, lat, lng, pin]) => {
			if (isReady && map && lat !== undefined && lng !== undefined)
				map.easeTo({
					center: [lng, lat],
					zoom: Math.max(map.getZoom(), pin ? PIN_ZOOM : 13),
					offset: [0, -100],
				});
		},
	);

	return (
		<>
			{/* MapLibre makes its container position: relative, so it gets a wrapper to fill. */}
			<div class="absolute inset-0 bg-stone-200">
				<div ref={(el) => (box = el)} class="h-full w-full" />
			</div>
			<Show when={failed()}>
				<p class="absolute inset-x-4 top-36 z-10 rounded-lg bg-white/90 p-2 text-center text-xs text-stone-600">
					{t("mapUnavailable")}
				</p>
			</Show>
		</>
	);
}
