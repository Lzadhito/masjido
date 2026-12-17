import { expect, it } from "vitest";
import { importPlaces } from "./importPlaces";

const head = "id,category,name_en,name_ko,area_en,address_en,lat,lng,halal";
it("imports valid rows and names bad lines", () => {
	const r = importPlaces(
		`${head}\na,masjid,"Big, Masjid",모스크,Area,Addr,37.5,127,\nb,mart,Mart,,Area,Addr,37.5,127,certified\nc,spaceport,X,,Area,Addr,37.5,127,`,
	);
	expect(r.places.map((p) => p.id)).toEqual(["a", "b"]);
	expect(r.places[0].name).toEqual({ en: "Big, Masjid", ko: "모스크" });
	expect(r.errors).toHaveLength(1);
	expect(r.errors[0]).toContain("Line 4");
});

import { validate } from "./validate";

it("validate flags missing name and out-of-range coordinates", () => {
	const base = {
		id: "x",
		category: "masjid",
		name: { en: "" },
		area: { en: "a" },
		address: { en: "b" },
		region: "seoul",
		country: "KR",
		lat: 91,
		lng: 0,
	};
	expect(Object.keys(validate(base)).sort()).toEqual(["lat", "name"]);
});

import { readFileSync } from "node:fs";

it("docs/sample-places.csv imports without errors", () => {
	const r = importPlaces(readFileSync("docs/sample-places.csv", "utf8"));
	expect(r.errors).toEqual([]);
	expect(r.places).toHaveLength(4);
});

it("keeps the verification, rejects blank coordinates and bad dates", () => {
	const h =
		"category,name_en,area_en,address_en,lat,lng,verified_date,verified_by";
	const r = importPlaces(
		`${h}\nmart,Good Mart,Itaewon,Addr,37.5,127,2026-12-01,Byungchan\nmart,No Spot,A,B,,,,\nmart,Bad Date,A,B,37,127,2026-02-31,Byungchan\nmart,No Name,A,B,37,127,2026-12-01,\nmart,Good Mart,Itaewon,Addr,37.5,127,,\n,,,,,,,`,
	);
	expect(r.places).toHaveLength(1);
	expect(r.places[0].id).toBe("good-mart-itaewon");
	expect(r.places[0].verified).toEqual({
		date: "2026-12-01",
		by: "Byungchan",
	});
	expect(r.errors.map((e) => e.split(":")[0])).toEqual([
		"Line 3",
		"Line 4",
		"Line 5",
		"Line 6",
	]);
});
