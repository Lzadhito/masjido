import {
	categories,
	halalLevels,
	ownerships,
	type Place,
	prayers,
} from "#/data/places";
import { contactTypes } from "./community";
import { isClock, isOpeningHours } from "./hours";

export const timeError = "Use HH:MM, 00:00 to 23:59";
const isDate = (d: string) => {
	const t = new Date(`${d}T00:00:00Z`);
	return !Number.isNaN(+t) && t.toISOString().slice(0, 10) === d;
};

/** Field -> message; empty means valid. Mirrors the database checks so errors show before saving. */
export function validate(p: Place): Record<string, string> {
	const e: Record<string, string> = {};
	const cat = categories.find((c) => c.id === p.category);
	if (!p.name.en.trim()) e.name = "English name is required";
	if (!p.area.en.trim()) e.area = "English area is required";
	if (!p.address.en.trim()) e.address = "English address is required";
	if (!cat) e.category = "Choose a category";
	if (p.halal && !halalLevels.some((h) => h.id === p.halal))
		e.halal = "Unknown halal level";
	else if (p.halal && cat && !cat.takesHalal)
		e.halal = "Halal level only applies to restaurants and marts";
	if (!(Math.abs(p.lat) <= 90)) e.lat = "Latitude must be between -90 and 90";
	if (!(Math.abs(p.lng) <= 180))
		e.lng = "Longitude must be between -180 and 180";
	if (p.openingHours !== undefined && !isOpeningHours(p.openingHours))
		e.hours = "Opening hours are not in a known shape";
	if (p.hoursNote && !p.hoursNote.en.trim())
		e.hoursNote = "Hours note needs an English text";
	if (p.station && !p.station.en.trim())
		e.station = "Station needs an English text";
	if (p.jumuah) {
		if (!["masjid", "musalla"].includes(p.category))
			e.jumuah = "Jumu'ah only applies to masjid and musalla";
		else if (!p.jumuah.every(isClock)) e.jumuah = timeError;
	}
	if (p.prayerTimes || p.prayerTimesUpdated) {
		if (p.category !== "masjid")
			e.prayerTimes = "Prayer times only apply to masjids";
		else {
			for (const k of prayers) {
				const t = p.prayerTimes?.[k];
				if (t !== undefined && !isClock(t)) e[`prayer_${k}`] = timeError;
			}
			if (p.prayerTimesUpdated && !isDate(p.prayerTimesUpdated))
				e.prayerTimesUpdated = "Use a date like 2026-12-01";
		}
	}
	if (p.ownership !== undefined) {
		if (!(ownerships as readonly string[]).includes(p.ownership))
			e.ownership = "Ownership is waqf or owned";
		else if (p.category !== "masjid")
			e.ownership = "Ownership only applies to masjids";
	}
	if (p.community?.programs?.some((l) => !l.en.trim()))
		e.programs = "Each program needs an English text";
	for (const k of contactTypes) {
		const v = p.community?.contacts?.[k];
		if (v && !/^https:\/\/\S+$/.test(v))
			e[`contact_${k}`] = "Link must start with https://";
	}
	return e;
}
