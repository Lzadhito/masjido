import type { Place } from "#/data/places";

export type Point = { lat: number; lng: number };

/** Great-circle distance in km (haversine). */
export function distanceKm(a: Point, b: Point): number {
	const rad = (d: number) => (d * Math.PI) / 180;
	const h =
		Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
		Math.cos(rad(a.lat)) *
			Math.cos(rad(b.lat)) *
			Math.sin(rad(b.lng - a.lng) / 2) ** 2;
	return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Walking minutes at 5 km/h, as a straight-line estimate. */
export function walkMinutes(km: number): number {
	return Math.max(1, Math.round((km / 5) * 60));
}

/** Nearest place whose category is in `cats`, or undefined. */
export function nearest(
	list: Place[],
	from: Point,
	cats: string[],
): { place: Place; km: number } | undefined {
	let best: { place: Place; km: number } | undefined;
	for (const p of list) {
		if (!cats.includes(p.category)) continue;
		const km = distanceKm(from, p);
		if (!best || km < best.km) best = { place: p, km };
	}
	return best;
}

export function formatKm(km: number): string {
	return km < 1 ? `${Math.round(km * 10) * 100} m` : `${km.toFixed(1)} km`;
}
