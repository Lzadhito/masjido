import type { Place } from "#/data/places";
import { distanceKm, type Point } from "./geo";

/** Category filter (one id, or the list a chip covers) plus case-insensitive substring search over name and area in every language; nearest first when `from` is given. */
export function filterPlaces(
	list: Place[],
	opts: { cat?: string; cats?: string[]; q?: string; from?: Point },
): Place[] {
	const q = opts.q?.trim().toLowerCase();
	const out = list.filter((p) => {
		if (opts.cat && p.category !== opts.cat) return false;
		if (opts.cats && !opts.cats.includes(p.category)) return false;
		if (!q) return true;
		return [p.name.en, p.name.ko, p.area.en, p.area.ko].some((s) =>
			s?.toLowerCase().includes(q),
		);
	});
	const from = opts.from;
	return from
		? out.sort((a, b) => distanceKm(from, a) - distanceKm(from, b))
		: out;
}
