import type { Community } from "#/data/places";

export const contactTypes = ["kakao", "whatsapp", "instagram", "web"] as const;

/**
 * What the place form saves: only offers that fit the category, and programs and contacts only for masjids.
 * Blank rows and blank links are dropped; nothing left means no community data at all.
 */
export function cleanCommunity(
	c: Community | undefined,
	category: string,
	fittingOfferIds: string[],
): Community | undefined {
	if (!c) return undefined;
	const out: Community = {
		offers: (c.offers ?? []).filter((id) => fittingOfferIds.includes(id)),
	};
	if (category === "masjid") {
		const programs = (c.programs ?? [])
			.map((l) => ({ en: l.en.trim(), ko: l.ko?.trim() || undefined }))
			.filter((l) => l.en || l.ko);
		if (programs.length) out.programs = programs;
		const contacts: NonNullable<Community["contacts"]> = {};
		for (const k of contactTypes) {
			const v = c.contacts?.[k]?.trim();
			if (v) contacts[k] = v;
		}
		if (Object.keys(contacts).length) out.contacts = contacts;
	}
	return out.offers?.length || out.programs || out.contacts ? out : undefined;
}

/** A readable id for a new offer from its English label, unique among `taken`. */
export function offerId(label: string, taken: string[]): string {
	const base =
		label
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, "-")
			.replace(/^-|-$/g, "") || "offer";
	let id = base;
	for (let n = 2; taken.includes(id); n++) id = `${base}-${n}`;
	return id;
}
