import { describe, expect, it } from "vitest";
import { formatHours, isOpeningHours, openState, parseHours } from "./hours";

// 2026-12-18 is a Friday. Seoul is UTC+9.
const seoul = (iso: string) => new Date(`${iso}+09:00`);

describe("parseHours", () => {
	it("reads day groups, several ranges and 24h", () => {
		expect(parseHours("mon-fri 09:00-18:00; sat 10:00-15:00")).toEqual({
			mon: [["09:00", "18:00"]],
			tue: [["09:00", "18:00"]],
			wed: [["09:00", "18:00"]],
			thu: [["09:00", "18:00"]],
			fri: [["09:00", "18:00"]],
			sat: [["10:00", "15:00"]],
		});
		expect(parseHours("24h")).toBe("24h");
		expect(parseHours(" Fri 09:00–12:00, 14:00-18:00 ")).toEqual({
			fri: [
				["09:00", "12:00"],
				["14:00", "18:00"],
			],
		});
		expect(Object.keys(parseHours("sun-tue 10:00-20:00"))).toEqual([
			"sun",
			"mon",
			"tue",
		]);
		expect(Object.keys(parseHours("05:00-22:00"))).toHaveLength(7);
		expect(parseHours("mon,wed 10:00-24:00")).toEqual({
			mon: [["10:00", "24:00"]],
			wed: [["10:00", "24:00"]],
		});
	});
	it("rejects what it can't read", () => {
		for (const bad of [
			"9 to 6",
			"",
			"mon-fri 9:00-18:00",
			"mon 25:00-26:00",
			"mon 24:00-02:00",
			"mon 10:00-10:00",
			"monday 09:00-18:00",
		])
			expect(() => parseHours(bad), bad).toThrow(
				"hours must look like mon-fri 09:00-18:00",
			);
	});
	it("formats back to the sheet form", () => {
		const s = "mon-fri 09:00-18:00; sat 10:00-15:00";
		expect(formatHours(parseHours(s))).toBe(s);
		expect(formatHours("24h")).toBe("24h");
		expect(
			formatHours(parseHours("mon 09:00-12:00,13:00-18:00; wed 10:00-11:00")),
		).toBe("mon 09:00-12:00,13:00-18:00; wed 10:00-11:00");
	});
	it("checks stored shapes", () => {
		expect(isOpeningHours({ mon: [["09:00", "18:00"]] })).toBe(true);
		expect(isOpeningHours({ funday: [["09:00", "18:00"]] })).toBe(false);
		expect(isOpeningHours({ mon: [["9:00", "18:00"]] })).toBe(false);
		expect(isOpeningHours("always")).toBe(false);
	});
});

describe("openState", () => {
	it("is open at 21:00 in Seoul whatever the phone's zone, and closes at 22:00", () => {
		const h = parseHours("mon-sun 05:00-22:00");
		// Same instant written in UTC and in New York time.
		expect(openState(h, new Date("2026-12-18T12:00:00Z"))).toEqual({
			status: "open",
			until: "22:00",
		});
		expect(openState(h, new Date("2026-12-18T07:00:00-05:00"))).toEqual({
			status: "open",
			until: "22:00",
		});
		expect(openState(h, seoul("2026-12-18T22:00"))).toEqual({
			status: "closed",
			next: { day: "sat", time: "05:00" },
		});
	});
	it("runs past midnight", () => {
		const h = parseHours("fri 18:00-02:00");
		expect(openState(h, seoul("2026-12-19T01:00"))).toEqual({
			status: "open",
			until: "02:00",
		});
		expect(openState(h, seoul("2026-12-19T02:00")).status).toBe("closed");
		// Sunday night into Monday wraps the week.
		expect(
			openState(parseHours("sun 20:00-03:00"), seoul("2026-12-21T01:00")),
		).toEqual({ status: "open", until: "03:00" });
	});
	it("joins ranges that touch across midnight", () => {
		const h = parseHours("fri 10:00-24:00; sat 00:00-02:00");
		expect(openState(h, seoul("2026-12-18T23:00"))).toEqual({
			status: "open",
			until: "02:00",
		});
	});
	it("is unknown without hours, open with 24h, closed on a missing day", () => {
		expect(openState(undefined, new Date())).toEqual({ status: "unknown" });
		expect(openState("24h", new Date())).toEqual({ status: "open" });
		expect(openState(parseHours("mon-sun 00:00-24:00"), new Date())).toEqual({
			status: "open",
		});
		expect(
			openState(parseHours("mon 09:00-18:00"), seoul("2026-12-18T12:00")),
		).toEqual({ status: "closed", next: { day: "mon", time: "09:00" } });
		expect(openState({}, new Date())).toEqual({ status: "closed" });
	});
});
