import type { Prayer } from "#/data/places";
import type { Point } from "./geo";

// Calculated prayer times (Muslim World League angles: Fajr 18°, Isha 17°; Asr Shafi'i), Korea time (UTC+9).
// Standard solar formulas, as in the open PrayTimes.org method. A masjid's own times override these.

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const fix = (a: number, b: number) => ((a % b) + b) % b;

function sun(jd: number) {
	const D = jd - 2451545.0;
	const g = fix(357.529 + 0.98560028 * D, 360);
	const q = fix(280.459 + 0.98564736 * D, 360);
	const L = fix(
		q + 1.915 * Math.sin(rad(g)) + 0.02 * Math.sin(rad(2 * g)),
		360,
	);
	const e = 23.439 - 0.00000036 * D;
	const ra = fix(
		deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(L)), Math.cos(rad(L)))) / 15,
		24,
	);
	return {
		decl: deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(L)))),
		eqt: q / 15 - ra,
	};
}

function julian(y: number, m: number, d: number) {
	if (m <= 2) {
		y -= 1;
		m += 12;
	}
	const A = Math.floor(y / 100);
	const B = 2 - A + Math.floor(A / 4);
	return (
		Math.floor(365.25 * (y + 4716)) +
		Math.floor(30.6001 * (m + 1)) +
		d +
		B -
		1524.5
	);
}

const clock = (h: number) => {
	const m = Math.round(fix(h, 24) * 60) % 1440;
	return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

/** The five times for the Seoul calendar day of `date`, at `at`. */
export function calcPrayerTimes(date: Date, at: Point): Record<Prayer, string> {
	const s = new Date(date.getTime() + 9 * 3600_000);
	const jd =
		julian(s.getUTCFullYear(), s.getUTCMonth() + 1, s.getUTCDate()) -
		at.lng / 360;
	const lat = at.lat;
	const noon = (t: number) => fix(12 - sun(jd + t / 24).eqt, 24);
	const angleTime = (angle: number, t: number, before: boolean) => {
		const { decl } = sun(jd + t / 24);
		const x =
			(-Math.sin(rad(angle)) - Math.sin(rad(decl)) * Math.sin(rad(lat))) /
			(Math.cos(rad(decl)) * Math.cos(rad(lat)));
		const T = deg(Math.acos(Math.max(-1, Math.min(1, x)))) / 15;
		return noon(t) + (before ? -T : T);
	};
	const asr = (t: number) => {
		const { decl } = sun(jd + t / 24);
		const a = -deg(Math.atan(1 / (1 + Math.tan(rad(Math.abs(lat - decl))))));
		return angleTime(a, t, false);
	};
	const local = (h: number) => h + 9 - at.lng / 15;
	return {
		fajr: clock(local(angleTime(18, 5, true))),
		// Dhuhr a minute after the sun passes its highest point, the common convention.
		dhuhr: clock(local(noon(12)) + 1 / 60),
		asr: clock(local(asr(13))),
		maghrib: clock(local(angleTime(0.833, 18, false))),
		isha: clock(local(angleTime(17, 18, false))),
	};
}

const KAABA = { lat: 21.4225, lng: 39.8262 };

/** Compass bearing to the Kaaba, degrees clockwise from true north. */
export function qibla(from: Point): number {
	const p = rad(from.lat);
	const dl = rad(KAABA.lng - from.lng);
	const b = Math.atan2(
		Math.sin(dl),
		Math.cos(p) * Math.tan(rad(KAABA.lat)) - Math.sin(p) * Math.cos(dl),
	);
	return fix(deg(b), 360);
}

/** "NW" style label for a bearing. */
export function compassPoint(bearing: number): string {
	return ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][
		Math.round(bearing / 45) % 8
	];
}

/** The next prayer after `now` (Seoul time) and minutes until it; after Isha, tomorrow's Fajr. */
export function nextPrayer(
	times: Record<Prayer, string>,
	now: Date,
): { prayer: Prayer; time: string; minutes: number } {
	const s = new Date(now.getTime() + 9 * 3600_000);
	const m = s.getUTCHours() * 60 + s.getUTCMinutes();
	const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
	const order: Prayer[] = ["fajr", "dhuhr", "asr", "maghrib", "isha"];
	const next = order.find((p) => mins(times[p]) > m);
	if (next)
		return { prayer: next, time: times[next], minutes: mins(times[next]) - m };
	return {
		prayer: "fajr",
		time: times.fajr,
		minutes: 1440 - m + mins(times.fajr),
	};
}
