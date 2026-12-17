import type { L, Lang, Offer } from "#/data/places";

/** Text in the chosen language, falling back to English when missing or blank. */
export function pick(l: L, lang: Lang): string {
	return l[lang]?.trim() || l.en;
}

/** Labels of a place's offers in list order; ids missing from the list (removed offers) are skipped. */
export function offerLabels(
	ids: string[] | undefined,
	offers: Offer[],
	lang: Lang,
): string[] {
	return offers
		.filter((o) => ids?.includes(o.id))
		.sort((a, b) => a.order - b.order)
		.map((o) => pick(o.label, lang));
}
