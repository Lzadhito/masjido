import type {
	Category,
	FilterGroup,
	HalalLevel,
	L,
	Offer,
	OpeningHours,
	Ownership,
	Place,
	PrayerTimes,
} from "#/data/places";

// Rows as the database returns them (see supabase/migrations). Nulls become undefined to match `Place`.
type PlaceRow = {
	id: string;
	category_id: string;
	region_id: string;
	name: L;
	area: L;
	address: L;
	lat: number;
	lng: number;
	phone: string | null;
	opening_hours: OpeningHours | null;
	hours_note: L | null;
	jumuah: string[] | null;
	prayer_times: PrayerTimes | null;
	prayer_times_updated: string | null;
	ownership: Ownership | null;
	station: L | null;
	halal_level_id: string | null;
	access_notes: L | null;
	verified_at: string | null;
	verified_by_name: string | null;
	community: Place["community"] | null;
	photos?: string[] | null;
	region: { country: string } | null;
};
export type Directory = {
	places: Place[];
	categories: Category[];
	filterGroups: FilterGroup[];
	halalLevels: HalalLevel[];
	offers: Offer[];
};

export function toPlace(r: PlaceRow): Place {
	return {
		id: r.id,
		category: r.category_id,
		name: r.name,
		area: r.area,
		address: r.address,
		region: r.region_id,
		country: r.region?.country ?? "KR",
		lat: r.lat,
		lng: r.lng,
		phone: r.phone ?? undefined,
		openingHours: r.opening_hours ?? undefined,
		hoursNote: r.hours_note ?? undefined,
		jumuah: r.jumuah?.length ? r.jumuah : undefined,
		prayerTimes: r.prayer_times ?? undefined,
		prayerTimesUpdated: r.prayer_times_updated ?? undefined,
		ownership: r.ownership ?? undefined,
		station: r.station ?? undefined,
		halal: r.halal_level_id ?? undefined,
		accessNotes: r.access_notes ?? undefined,
		verified: r.verified_at
			? { date: r.verified_at, by: r.verified_by_name ?? "" }
			: undefined,
		community: r.community ?? undefined,
		photos: r.photos?.length ? r.photos : undefined,
	};
}
