import type { Ownership, Place } from "#/data/places";
import { hoursFormatError, parseHours } from "./hours";
import { validate } from "./validate";

export type ImportResult = { places: Place[]; errors: string[] };

/** shortcut: handles quoted fields but not quoted newlines; use a CSV library if exports need them. */
function cells(line: string): string[] {
	const out: string[] = [];
	let cur = "";
	let q = false;
	for (let i = 0; i < line.length; i++) {
		const c = line[i];
		if (c === '"') {
			if (q && line[i + 1] === '"') {
				cur += '"';
				i++;
			} else q = !q;
		} else if (c === "," && !q) {
			out.push(cur);
			cur = "";
		} else cur += c;
	}
	return [...out, cur].map((x) => x.trim());
}

export function importPlaces(csv: string): ImportResult {
	const [head, ...rows] = csv.split(/\r?\n/);
	const cols = cells(head ?? "");
	const places: Place[] = [];
	const errors: string[] = [];
	const ids = new Set<string>();
	rows.forEach((line, i) => {
		// Spreadsheets export unused rows as bare commas.
		if (!line.replace(/,/g, "").trim()) return;
		const n = i + 2;
		const r = Object.fromEntries(cells(line).map((v, j) => [cols[j], v]));
		const l = (k: string) =>
			r[`${k}_en`]
				? { en: r[`${k}_en`], ko: r[`${k}_ko`] || undefined }
				: { en: "" };
		// Stable across re-imports, and two batches cannot overwrite each other.
		const slug = `${r.name_en} ${r.area_en}`
			.toLowerCase()
			.replace(/[^\p{L}\p{N}]+/gu, "-")
			.replace(/^-|-$/g, "");
		const date = r.verified_date;
		const by = r.verified_by;
		let openingHours: Place["openingHours"];
		let hoursBad = false;
		try {
			openingHours = r.hours ? parseHours(r.hours) : undefined;
		} catch {
			hoursBad = true;
		}
		const opt = (k: string) =>
			r[`${k}_en`] || r[`${k}_ko`] ? l(k) : undefined;
		const p: Place = {
			id: r.id || slug,
			category: r.category,
			name: l("name"),
			area: l("area"),
			address: l("address"),
			region: r.region || "seoul",
			country: r.country || "KR",
			// Number("") is 0, which would pin the place off the coast of Africa.
			lat: r.lat ? Number(r.lat) : Number.NaN,
			lng: r.lng ? Number(r.lng) : Number.NaN,
			phone: r.phone || undefined,
			openingHours,
			hoursNote: opt("hours_note"),
			// "13:00, 14:30" or "13:00 14:30": one time per khutbah.
			jumuah: r.jumuah ? r.jumuah.split(/[\s,]+/).filter(Boolean) : undefined,
			ownership: (r.ownership?.toLowerCase() || undefined) as
				| Ownership
				| undefined,
			station: opt("station"),
			halal: r.halal || undefined,
			accessNotes: r.access_notes_en ? { en: r.access_notes_en } : undefined,
			verified: date && by ? { date, by } : undefined,
		};
		const e = validate(p);
		if (hoursBad) e.hours = hoursFormatError;
		if (date || by) {
			const t = new Date(`${date}T00:00:00Z`);
			if (!by || Number.isNaN(+t) || t.toISOString().slice(0, 10) !== date)
				e.verified = "verified_date (YYYY-MM-DD) and verified_by go together";
		}
		if (ids.has(p.id)) e.id = "Same place appears twice";
		ids.add(p.id);
		if (Object.keys(e).length)
			errors.push(`Line ${n}: ${Object.values(e).join("; ")}`);
		else places.push(p);
	});
	return { places, errors };
}
