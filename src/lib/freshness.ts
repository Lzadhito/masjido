import type { Place } from "#/data/places";

/** shortcut: fixed 90-day window, to confirm with Byungchan; make it data in cp4. */
export const RECENT_DAYS = 90;

export type Freshness = "recent" | "stale" | "never";

export function freshness(p: Place, now = Date.now()): Freshness {
	if (!p.verified) return "never";
	const days = (now - new Date(p.verified.date).getTime()) / 86_400_000;
	return days <= RECENT_DAYS ? "recent" : "stale";
}
