import { describe, expect, it } from "vitest";
import { categories, halalLevels, places } from "#/data/places";
import { cleanCommunity, offerId } from "./community";
import { toPlace } from "./directory";
import { filterPlaces } from "./filter";
import { freshness } from "./freshness";
import { distanceKm, formatKm, nearest, walkMinutes } from "./geo";
import { ui } from "./i18n";
import { offerLabels, pick } from "./text";
import { validate } from "./validate";

describe("data", () => {
	it("has about 40 places across all categories, referencing real lists", () => {
		expect(places.length).toBeGreaterThanOrEqual(40);
		const catIds = categories.map((c) => c.id);
		const levelIds = halalLevels.map((h) => h.id);
		for (const c of catIds)
			expect(places.some((p) => p.category === c)).toBe(true);
		for (const p of places) {
			expect(catIds).toContain(p.category);
			if (p.halal) expect(levelIds).toContain(p.halal);
		}
	});
	it("gives a halal level only to categories that take one", () => {
		for (const p of places)
			if (!categories.find((c) => c.id === p.category)?.takesHalal)
				expect(p.halal).toBeUndefined();
	});
	it("passes the validator", () => {
		for (const p of places) expect(validate(p), p.id).toEqual({});
	});
	it("has ids that are unique", () => {
		expect(new Set(places.map((p) => p.id)).size).toBe(places.length);
	});
});

describe("pick", () => {
	it("uses Korean when present, English when missing or blank", () => {
		expect(pick({ en: "A", ko: "가" }, "ko")).toBe("가");
		expect(pick({ en: "A" }, "ko")).toBe("A");
		expect(pick({ en: "A", ko: "  " }, "ko")).toBe("A");
		expect(pick({ en: "A", ko: "가" }, "en")).toBe("A");
	});
});

describe("filterPlaces", () => {
	it("finds the same place by English and Korean text, ignoring case", () => {
		const a = filterPlaces(places, { q: "CENTRAL" }).map((p) => p.id);
		const b = filterPlaces(places, { q: "서울중앙" }).map((p) => p.id);
		expect(a).toContain("seoul-central-masjid");
		expect(b).toEqual(["seoul-central-masjid"]);
	});
	it("matches area", () => {
		expect(
			filterPlaces(places, { q: "busan" }).every((p) => p.region === "Busan"),
		).toBe(true);
	});
	it("filters by category and clears", () => {
		expect(
			filterPlaces(places, { cat: "masjid" }).every(
				(p) => p.category === "masjid",
			),
		).toBe(true);
		expect(filterPlaces(places, {}).length).toBe(places.length);
	});
	it("returns nothing for no match", () => {
		expect(filterPlaces(places, { q: "zzzz-nothing" })).toEqual([]);
	});
});

describe("geo", () => {
	const cityHall = { lat: 37.5663, lng: 126.9779 };
	const busan = { lat: 35.1796, lng: 129.0756 };
	it("measures known distances", () => {
		expect(distanceKm(cityHall, cityHall)).toBe(0);
		expect(distanceKm(cityHall, busan)).toBeGreaterThan(320);
		expect(distanceKm(cityHall, busan)).toBeLessThan(330);
	});
	it("estimates walking time and formats distance", () => {
		expect(walkMinutes(5)).toBe(60);
		expect(walkMinutes(0)).toBe(1);
		expect(formatKm(0.43)).toBe("400 m");
		expect(formatKm(1.24)).toBe("1.2 km");
	});
	it("finds the nearest place of the given categories", () => {
		const n = nearest(places, cityHall, ["masjid", "musalla"]);
		expect(n && ["masjid", "musalla"]).toContain(n?.place.category);
		const all = places
			.filter((p) => ["masjid", "musalla"].includes(p.category))
			.map((p) => distanceKm(cityHall, p));
		expect(n?.km).toBe(Math.min(...all));
		expect(nearest(places, cityHall, [])).toBeUndefined();
	});
});

describe("filterPlaces by distance", () => {
	const from = { lat: 37.5663, lng: 126.9779 };
	it("orders nearest first and still applies filters", () => {
		const r = filterPlaces(places, { cat: "musalla", from });
		expect(r.length).toBeGreaterThan(1);
		expect(r.every((p) => p.category === "musalla")).toBe(true);
		const d = r.map((p) => distanceKm(from, p));
		expect(d).toEqual([...d].sort((a, b) => a - b));
	});
	it("keeps the default order without a location", () => {
		expect(filterPlaces(places, {}).map((p) => p.id)).toEqual(
			places.map((p) => p.id),
		);
	});
});

describe("freshness", () => {
	const now = new Date("2026-12-02").getTime();
	const at = (date?: string) =>
		({ verified: date ? { date, by: "x" } : undefined }) as never;
	it("is recent within 90 days, stale after, never without a record", () => {
		expect(freshness(at("2026-11-02"), now)).toBe("recent");
		expect(freshness(at("2026-08-04"), now)).toBe("stale");
		expect(freshness(at(undefined), now)).toBe("never");
	});
});

describe("Korean text", () => {
	it("has a non-empty Korean value for every English string, and no extras", () => {
		expect(Object.keys(ui.ko).sort()).toEqual(Object.keys(ui.en).sort());
		for (const [k, v] of Object.entries(ui.ko))
			expect(v.trim(), k).not.toBe("");
	});
});

describe("database mapping", () => {
	it("turns a database row back into the sample Place shape", () => {
		for (const p of places) {
			const row = {
				id: p.id,
				category_id: p.category,
				region_id: p.region,
				name: p.name,
				area: p.area,
				address: p.address,
				lat: p.lat,
				lng: p.lng,
				phone: p.phone ?? null,
				opening_hours: p.openingHours ?? null,
				hours_note: p.hoursNote ?? null,
				jumuah: p.jumuah ?? null,
				prayer_times: p.prayerTimes ?? null,
				prayer_times_updated: p.prayerTimesUpdated ?? null,
				ownership: p.ownership ?? null,
				station: p.station ?? null,
				halal_level_id: p.halal ?? null,
				access_notes: p.accessNotes ?? null,
				verified_at: p.verified?.date ?? null,
				verified_by_name: p.verified?.by ?? null,
				community: p.community ?? null,
				region: { country: p.country },
			};
			expect(toPlace(row)).toEqual(p);
		}
	});
});

describe("offerLabels", () => {
	const offers = [
		{ id: "wudu", label: { en: "Wudu" }, order: 2, categories: ["masjid"] },
		{
			id: "stay",
			label: { en: "Stay", ko: "숙박" },
			order: 1,
			categories: ["masjid"],
		},
		{ id: "gone", label: { en: "Gone" }, order: 3, categories: ["masjid"] },
	];

	it("follows list order, not the place's order", () => {
		expect(offerLabels(["wudu", "stay"], offers, "en")).toEqual([
			"Stay",
			"Wudu",
		]);
	});
	it("uses Korean when present and falls back to English when not", () => {
		expect(offerLabels(["wudu", "stay"], offers, "ko")).toEqual([
			"숙박",
			"Wudu",
		]);
	});
	it("skips ids that are not in the list, and handles no offers", () => {
		expect(offerLabels(["removed", "wudu"], offers, "en")).toEqual(["Wudu"]);
		expect(offerLabels(undefined, offers, "en")).toEqual([]);
	});
});

describe("cleanCommunity", () => {
	const full = {
		offers: ["wudu", "traveller-stay"],
		programs: [{ en: " Sunday school ", ko: " " }, { en: "" }],
		contacts: { kakao: " https://open.kakao.com/o/a ", web: "  " },
	};
	it("keeps trimmed programs and links for a masjid, drops blanks", () => {
		expect(cleanCommunity(full, "masjid", ["wudu", "traveller-stay"])).toEqual({
			offers: ["wudu", "traveller-stay"],
			programs: [{ en: "Sunday school", ko: undefined }],
			contacts: { kakao: "https://open.kakao.com/o/a" },
		});
	});
	it("drops programs, contacts and misfit offers for a musalla", () => {
		expect(cleanCommunity(full, "musalla", ["wudu"])).toEqual({
			offers: ["wudu"],
		});
	});
	it("returns nothing when everything is empty", () => {
		expect(cleanCommunity({ offers: ["x"] }, "masjid", [])).toBeUndefined();
		expect(cleanCommunity(undefined, "masjid", [])).toBeUndefined();
	});
	it("keeps a program with only Korean text so validation can flag it", () => {
		const c = cleanCommunity(
			{ programs: [{ en: "", ko: "수업" }] },
			"masjid",
			[],
		);
		const place = { ...places[0], community: c };
		expect(validate(place).programs).toBeDefined();
	});
});

describe("contact link validation", () => {
	const withLink = (kakao: string) => ({
		...places[0],
		community: { contacts: { kakao } },
	});
	it("accepts https and rejects other schemes and plain text", () => {
		expect(validate(withLink("https://open.kakao.com/o/a"))).toEqual({});
		for (const bad of [
			"javascript:alert(1)",
			"kakao group",
			"http://a.com",
			"https://a b",
		])
			expect(validate(withLink(bad)).contact_kakao, bad).toBeDefined();
	});
});

describe("offerId", () => {
	it("makes a readable slug and avoids ids already taken", () => {
		expect(offerId("Women's prayer area!", [])).toBe("women-s-prayer-area");
		expect(offerId("Parking", ["parking", "parking-2"])).toBe("parking-3");
		expect(offerId("주차", [])).toBe("offer");
	});
});
