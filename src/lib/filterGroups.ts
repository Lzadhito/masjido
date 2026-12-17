import type { Category, FilterGroup, L } from "#/data/places";

export type Chip = { id: string; label: L; categories: string[] };

/** Explore chips in list order, each with the categories it covers; groups without a category are left out. */
export function chips(groups: FilterGroup[], cats: Category[]): Chip[] {
	return [...groups]
		.sort((a, b) => a.order - b.order)
		.map((g) => ({
			id: g.id,
			label: g.label,
			categories: [...cats]
				.sort((a, b) => a.order - b.order)
				.filter((c) => c.filterGroup === g.id)
				.map((c) => c.id),
		}))
		.filter((c) => c.categories.length);
}
