import { categories, halalLevels, type Place } from "#/data/places";
import { contactTypes } from "./community";

/** Field -> message; empty means valid. Mirrors the database checks so errors show before saving. */
export function validate(p: Place): Record<string, string> {
	const e: Record<string, string> = {};
	if (!p.name.en.trim()) e.name = "English name is required";
	if (!p.area.en.trim()) e.area = "English area is required";
	if (!p.address.en.trim()) e.address = "English address is required";
	if (!categories.some((c) => c.id === p.category))
		e.category = "Choose a category";
	if (p.halal && !halalLevels.some((h) => h.id === p.halal))
		e.halal = "Unknown halal level";
	if (!(Math.abs(p.lat) <= 90)) e.lat = "Latitude must be between -90 and 90";
	if (!(Math.abs(p.lng) <= 180))
		e.lng = "Longitude must be between -180 and 180";
	if (p.community?.programs?.some((l) => !l.en.trim()))
		e.programs = "Each program needs an English text";
	for (const k of contactTypes) {
		const v = p.community?.contacts?.[k];
		if (v && !/^https:\/\/\S+$/.test(v))
			e[`contact_${k}`] = "Link must start with https://";
	}
	return e;
}
