import { type Prayer, type PrayerTimes, prayers } from "#/data/places";

export type PrayerTime = {
	prayer: Prayer;
	time: string;
	/** "masjid" = typed by the masjid (shown as the masjid's times); "calculated" = ours. */
	source: "masjid" | "calculated";
};

/** The masjid's own time wins for each prayer it set; every other prayer keeps the calculated time. */
export function mergePrayerTimes(
	calculated: Record<Prayer, string>,
	own: PrayerTimes | undefined,
): PrayerTime[] {
	return prayers.map((prayer) => {
		const t = own?.[prayer];
		return t
			? { prayer, time: t, source: "masjid" }
			: { prayer, time: calculated[prayer], source: "calculated" };
	});
}
