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
	expect(r.places).toHaveLength(5);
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

it("reads hours, hours note, Jumu'ah, ownership and station", () => {
	const h =
		"category,name_en,area_en,address_en,lat,lng,hours,hours_note_en,jumuah,ownership,station_en,station_ko";
	const r = importPlaces(
		`${h}\nmasjid,M,A,B,37,127,mon-fri 09:00-18:00; sat 10:00-15:00,Closed on Chuseok,"13:00, 14:30",Owned,"Itaewon Station, exit 3",이태원역 3번 출구\nmart,Open,A,B,37,127,24h,,,,,`,
	);
	expect(r.errors).toEqual([]);
	const [m, open] = r.places;
	expect(m.openingHours).toMatchObject({ sat: [["10:00", "15:00"]] });
	expect(m.hoursNote).toEqual({ en: "Closed on Chuseok", ko: undefined });
	expect(m.jumuah).toEqual(["13:00", "14:30"]);
	expect(m.ownership).toBe("owned");
	expect(m.station).toEqual({
		en: "Itaewon Station, exit 3",
		ko: "이태원역 3번 출구",
	});
	expect(open.openingHours).toBe("24h");
	expect(open.station).toBeUndefined();
});

it("names the line of each new field it can't use", () => {
	const h =
		"category,name_en,area_en,address_en,lat,lng,hours,jumuah,ownership";
	const rows = [
		"masjid,A,X,Y,37,127,,,", // line 2: fine
		"masjid,B,X,Y,37,127,,,", // 3
		"masjid,C,X,Y,37,127,,,", // 4
		"masjid,D,X,Y,37,127,,,", // 5
		"masjid,E,X,Y,37,127,,,", // 6
		"masjid,F,X,Y,37,127,9 to 6,,", // 7
		"restaurant,G,X,Y,37,127,,13:00,", // 8
		"masjid,H,X,Y,37,127,,25:00,", // 9
		"masjid,I,X,Y,37,127,,,rented", // 10
		"musalla,J,X,Y,37,127,,,waqf", // 11
	];
	const r = importPlaces([h, ...rows].join("\n"));
	expect(r.places).toHaveLength(5);
	expect(r.errors).toEqual([
		"Line 7: hours must look like mon-fri 09:00-18:00",
		"Line 8: Jumu'ah only applies to masjid and musalla",
		"Line 9: Use HH:MM, 00:00 to 23:59",
		"Line 10: Ownership is waqf or owned",
		"Line 11: Ownership only applies to masjids",
	]);
});
