import {
	type Day,
	days,
	type OpeningHours,
	type TimeRange,
} from "#/data/places";

/** Shown to Byungchan when a sheet cell can't be read. */
export const hoursFormatError = "hours must look like mon-fri 09:00-18:00";

const isTime = (t: string, allow24 = false) =>
	/^([01]\d|2[0-3]):[0-5]\d$/.test(t) || (allow24 && t === "24:00");

/** "HH:MM", 00:00 to 23:59 (the format for prayer and Jumu'ah times). */
export const isClock = (t: string) => isTime(t);

/** Whether a stored value has the right shape; mirrors public.is_opening_hours in the database. */
export function isOpeningHours(h: unknown): h is OpeningHours {
	if (h === "24h") return true;
	if (!h || typeof h !== "object" || Array.isArray(h)) return false;
	return Object.entries(h).every(
		([d, ranges]) =>
			(days as readonly string[]).includes(d) &&
			Array.isArray(ranges) &&
			ranges.every(
				(r) =>
					Array.isArray(r) &&
					r.length === 2 &&
					isTime(r[0]) &&
					isTime(r[1], true) &&
					r[0] !== r[1],
			),
	);
}

function dayList(spec: string): Day[] | undefined {
	const out: Day[] = [];
	for (const part of spec.split(",")) {
		const [a, b] = part.split("-").map((x) => days.indexOf(x as Day));
		if (a < 0 || (b !== undefined && b < 0)) return undefined;
		// "sun-thu" wraps through the week.
		for (let i = a, steps = 0; steps < 7; i = (i + 1) % 7, steps++) {
			out.push(days[i]);
			if (i === (b ?? a)) break;
		}
	}
	return out;
}

/**
 * Reads the sheet format: `mon-fri 09:00-18:00; sat 10:00-15:00`, several ranges with commas
 * (`fri 09:00-12:00,14:00-18:00`), a day group like `mon,wed`, `24h` for always open, or a range
 * alone for every day. Throws `hoursFormatError` when it can't.
 */
export function parseHours(text: string): OpeningHours {
	const s = text.trim().toLowerCase().replace(/[–—]/g, "-");
	if (s === "24h") return "24h";
	const out: Partial<Record<Day, TimeRange[]>> = {};
	const segments = s
		.split(";")
		.map((x) => x.trim())
		.filter(Boolean);
	if (!segments.length) throw new Error(hoursFormatError);
	for (const seg of segments) {
		const m = /^(?:([a-z,-]+)\s+)?(\S.*)$/.exec(seg);
		const ds = m && (m[1] ? dayList(m[1]) : [...days]);
		if (!m || !ds) throw new Error(hoursFormatError);
		const ranges: TimeRange[] = [];
		for (const r of m[2].split(",").map((x) => x.trim())) {
			if (r === "24h") {
				ranges.push(["00:00", "24:00"]);
				continue;
			}
			const t = /^(\d\d:\d\d)\s*-\s*(\d\d:\d\d)$/.exec(r);
			if (!t || !isTime(t[1]) || !isTime(t[2], true) || t[1] === t[2])
				throw new Error(hoursFormatError);
			ranges.push([t[1], t[2]]);
		}
		for (const d of ds) out[d] = [...(out[d] ?? []), ...ranges];
	}
	return out;
}

/** The sheet format again, grouping days with the same ranges (`mon-fri 09:00-18:00; sat 10:00-15:00`). */
export function formatHours(h: OpeningHours): string {
	if (h === "24h") return "24h";
	const key = (d: Day) => (h[d] ?? []).map((r) => r.join("-")).join(",");
	const parts: string[] = [];
	for (let i = 0; i < 7; ) {
		let j = i;
		while (j + 1 < 7 && key(days[j + 1]) === key(days[i])) j++;
		if (key(days[i]))
			parts.push(
				`${i === j ? days[i] : `${days[i]}-${days[j]}`} ${key(days[i])}`,
			);
		i = j + 1;
	}
	return parts.join("; ");
}

export type OpenState =
	| { status: "unknown" }
	/** `until` is the closing time; absent when it never closes. */
	| { status: "open"; until?: string }
	/** `next` is the next opening; absent when it never opens. */
	| { status: "closed"; next?: { day: Day; time: string } };

const WEEK = 7 * 1440;
const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const clock = (m: number) => {
	const x = ((m % 1440) + 1440) % 1440;
	return `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`;
};

/** Minutes since Monday 00:00 in Seoul. Korea has one offset all year (UTC+9, no daylight saving). */
function seoulWeekMinute(now: Date): number {
	const t = new Date(now.getTime() + 9 * 3600_000);
	return (
		((t.getUTCDay() + 6) % 7) * 1440 + t.getUTCHours() * 60 + t.getUTCMinutes()
	);
}

/**
 * Open or closed at `now`, always in Seoul time (tourists' phones often keep their home zone).
 * Ranges that touch, like `sat 18:00-24:00` and `sun 00:00-02:00`, count as one opening.
 */
export function openState(h: OpeningHours | undefined, now: Date): OpenState {
	if (!h) return { status: "unknown" };
	if (h === "24h") return { status: "open" };
	const spans: [number, number][] = [];
	days.forEach((d, i) => {
		for (const [a, b] of h[d] ?? []) {
			const start = i * 1440 + mins(a);
			const end = i * 1440 + mins(b) + (mins(b) <= mins(a) ? 1440 : 0);
			// Copies one week back and ahead, so Sunday night reaches into Monday.
			for (const k of [-WEEK, 0, WEEK]) spans.push([start + k, end + k]);
		}
	});
	if (!spans.length) return { status: "closed" };
	spans.sort((x, y) => x[0] - y[0]);
	const merged: [number, number][] = [];
	for (const s of spans) {
		const last = merged.at(-1);
		if (last && s[0] <= last[1]) last[1] = Math.max(last[1], s[1]);
		else merged.push([...s]);
	}
	const m = seoulWeekMinute(now);
	const cur = merged.find(([a, b]) => a <= m && m < b);
	if (cur)
		return cur[1] - cur[0] >= WEEK
			? { status: "open" }
			: { status: "open", until: clock(cur[1]) };
	const next = merged.find(([a]) => a > m);
	if (!next) return { status: "closed" };
	const day = days[Math.floor((((next[0] % WEEK) + WEEK) % WEEK) / 1440)];
	return { status: "closed", next: { day, time: clock(next[0]) } };
}
