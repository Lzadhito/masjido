import type { Category, HalalLevel, L, Offer, Place } from "#/data/places";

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
	hours: string | null;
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
		hours: r.hours ?? undefined,
		halal: r.halal_level_id ?? undefined,
		accessNotes: r.access_notes ?? undefined,
		verified: r.verified_at
			? { date: r.verified_at, by: r.verified_by_name ?? "" }
			: undefined,
		community: r.community ?? undefined,
		photos: r.photos?.length ? r.photos : undefined,
	};
}
