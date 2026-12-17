import { describe, expect, it } from "vitest";
import { categories, filterGroups, places } from "#/data/places";
import { filterPlaces } from "./filter";
import { chips } from "./filterGroups";
import { mergePrayerTimes } from "./prayerTimes";
import { pick } from "./text";
import { validate } from "./validate";

describe("filter groups", () => {
	it("merges masjid and musalla into one chip, one chip each for the rest", () => {
		const c = chips(filterGroups, categories);
		expect(c.map((x) => [pick(x.label, "en"), x.categories])).toEqual([
			["Mosques & Musallas", ["masjid", "musalla"]],
			["Prayer rooms", ["prayer-room"]],
			["Restaurants", ["restaurant"]],
			["Marts", ["mart"]],
		]);
		const prayer = filterPlaces(places, { cats: c[0].categories });
		expect(new Set(prayer.map((p) => p.category))).toEqual(
			new Set(["masjid", "musalla"]),
		);
	});
	it("labels musalla and prayer room apart", () => {
		const label = (id: string) => categories.find((c) => c.id === id)?.label;
		expect(label("musalla")).toEqual({ en: "Musalla", ko: "무살라" });
		expect(label("prayer-room")).toEqual({ en: "Prayer room", ko: "기도실" });
		expect(categories.find((c) => c.id === "prayer-room")?.takesHalal).toBe(
			false,
		);
	});
});

describe("manual prayer times", () => {
	const calc = {
		fajr: "05:40",
		dhuhr: "12:25",
		asr: "14:50",
		maghrib: "17:15",
		isha: "18:40",
	};
	it("uses the masjid's time only where it set one", () => {
		const t = mergePrayerTimes(calc, { isha: "20:30" });
		expect(t.find((x) => x.prayer === "isha")).toEqual({
			prayer: "isha",
			time: "20:30",
			source: "masjid",
		});
		expect(t.filter((x) => x.source === "calculated")).toHaveLength(4);
		expect(mergePrayerTimes(calc, undefined).map((x) => x.time)).toEqual(
			Object.values(calc),
		);
	});
});

describe("validate new fields", () => {
	const masjid = {
		id: "m",
		category: "masjid",
		name: { en: "M" },
		area: { en: "A" },
		address: { en: "B" },
		region: "seoul",
		country: "KR",
		lat: 37,
		lng: 127,
	};
	it("accepts a full masjid", () => {
		expect(
			validate({
				...masjid,
				jumuah: ["13:00", "14:30"],
				prayerTimes: { isha: "20:30" },
				prayerTimesUpdated: "2026-12-01",
				ownership: "owned",
				station: { en: "Itaewon Station, exit 3" },
				openingHours: "24h",
			}),
		).toEqual({});
	});
	it("rejects a bad prayer time, and fields on the wrong category", () => {
		expect(validate({ ...masjid, prayerTimes: { fajr: "25:00" } })).toEqual({
			prayer_fajr: "Use HH:MM, 00:00 to 23:59",
		});
		const shop = { ...masjid, category: "mart" };
		expect(validate({ ...shop, jumuah: ["13:00"] }).jumuah).toBe(
			"Jumu'ah only applies to masjid and musalla",
		);
		expect(
			validate({ ...shop, prayerTimes: { isha: "20:00" } }).prayerTimes,
		).toBeDefined();
		expect(validate({ ...shop, ownership: "owned" }).ownership).toBeDefined();
		expect(
			validate({ ...masjid, ownership: "rented" as "owned" }).ownership,
		).toBe("Ownership is waqf or owned");
		expect(validate({ ...masjid, halal: "certified" }).halal).toBeDefined();
	});
});
