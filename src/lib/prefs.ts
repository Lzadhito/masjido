import { createSignal } from "solid-js";
import type { Lang } from "#/data/places";
import type { Point } from "./geo";
import { ui } from "./i18n";

// Client-only app (no SSR), so module-scope signals are fine here. Everything stays on the phone:
// there is no visitor login before Ramadan (ADR 010).

const read = <T>(k: string, fallback: T): T => {
	try {
		const v = localStorage.getItem(k);
		return v ? (JSON.parse(v) as T) : fallback;
	} catch {
		return fallback;
	}
};
const write = (k: string, v: unknown) => {
	try {
		localStorage.setItem(k, JSON.stringify(v));
	} catch {
		// Private mode or full storage: the choice lasts for this visit only.
	}
};

export type MapApp = "kakao" | "naver" | "google";

const [lang, setLangRaw] = createSignal<Lang>(read("masjido.lang", "en"));
const [mapApp, setMapAppRaw] = createSignal<MapApp>(
	read("masjido.mapApp", "kakao"),
);
const [saved, setSavedRaw] = createSignal<string[]>(read("masjido.saved", []));

export { lang, mapApp, saved };

export function setLang(l: Lang) {
	setLangRaw(l);
	write("masjido.lang", l);
	document.documentElement.lang = l;
}
export function setMapApp(a: MapApp) {
	setMapAppRaw(a);
	write("masjido.mapApp", a);
}
export function toggleSaved(id: string) {
	const next = saved().includes(id)
		? saved().filter((x) => x !== id)
		: [...saved(), id];
	setSavedRaw(next);
	write("masjido.saved", next);
}

export type UiKey = keyof (typeof ui)["en"];
/** Text in the chosen language, with `{name}` placeholders filled. */
export function t(
	key: UiKey,
	vars: Record<string, string | number> = {},
): string {
	let s: string = ui[lang()][key];
	for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
	return s;
}
/** The same text in the other language, for the bilingual labels in the mockups ("Directions (길찾기)"). */
export function tOther(
	key: UiKey,
	vars: Record<string, string | number> = {},
): string {
	let s: string = ui[lang() === "en" ? "ko" : "en"][key];
	for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
	return s;
}

// Where the visitor is, once they allow it. Falls back to central Seoul for prayer times and qibla.
export const SEOUL: Point = { lat: 37.5665, lng: 126.978 };
const [here, setHere] = createSignal<Point | undefined>(undefined);
const [locState, setLocState] = createSignal<
	"idle" | "finding" | "denied" | "unavailable"
>("idle");

export { here, locState };

export function locate() {
	if (!("geolocation" in navigator)) return setLocState("unavailable");
	setLocState("finding");
	navigator.geolocation.getCurrentPosition(
		(p) => {
			setHere({ lat: p.coords.latitude, lng: p.coords.longitude });
			setLocState("idle");
		},
		(e) =>
			setLocState(e.code === e.PERMISSION_DENIED ? "denied" : "unavailable"),
		{ enableHighAccuracy: false, timeout: 10_000, maximumAge: 60_000 },
	);
}

// If the visitor already allowed location on an earlier visit, use it without asking again.
navigator.permissions
	?.query({ name: "geolocation" })
	.then((s) => s.state === "granted" && locate())
	.catch(() => {});
