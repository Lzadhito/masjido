import { expect, it } from "vitest";
import { calcPrayerTimes, compassPoint, nextPrayer, qibla } from "./prayerCalc";

const seoul = { lat: 37.5356, lng: 126.9932 };
const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));

it("calculates plausible Seoul times for mid-December", () => {
	const t = calcPrayerTimes(new Date("2026-12-17T03:00:00Z"), seoul);
	// Checked by hand: solar noon 12:28 (127°E, equation of time +4 min), sunset about 17:16,
	// Asr shadow ratio 1 at noon altitude 29° gives 14:58.
	const ref = {
		fajr: "06:06",
		dhuhr: "12:29",
		asr: "14:58",
		maghrib: "17:15",
		isha: "18:44",
	};
	for (const k of Object.keys(ref) as (keyof typeof ref)[])
		expect(
			Math.abs(toMin(t[k]) - toMin(ref[k])),
			`${k} ${t[k]}`,
		).toBeLessThanOrEqual(3);
});

it("points the qibla west-north-west from Seoul", () => {
	const b = qibla(seoul);
	expect(b).toBeGreaterThan(280);
	expect(b).toBeLessThan(290);
	expect(compassPoint(b)).toBe("W");
	expect(compassPoint(300)).toBe("NW");
});

it("finds the next prayer, wrapping to Fajr after Isha", () => {
	const times = {
		fajr: "06:00",
		dhuhr: "12:20",
		asr: "14:50",
		maghrib: "17:15",
		isha: "18:45",
	};
	expect(nextPrayer(times, new Date("2026-12-17T14:00:00+09:00"))).toEqual({
		prayer: "asr",
		time: "14:50",
		minutes: 50,
	});
	expect(nextPrayer(times, new Date("2026-12-17T20:00:00+09:00"))).toEqual({
		prayer: "fajr",
		time: "06:00",
		minutes: 600,
	});
});
