import { categoryIcon, paths } from "#/components/Icon";
import type { Category, Place } from "#/data/places";
import { freshness } from "./freshness";

/** Teardrop pin in the category colour with its icon; masjids are larger (the masjid is the hub). Stale places are faded. */
export function pinEl(
	p: Place,
	selected: boolean,
	categories: Category[],
): HTMLElement {
	const hub = p.category === "masjid";
	const color = categories.find((c) => c.id === p.category)?.color ?? "#57534e";
	const size = (hub ? 34 : 28) * (selected ? 1.25 : 1);
	const el = document.createElement("div");
	// The map positions this element and owns its `transform`: rotate an inner element instead.
	el.style.cssText = `width:${size}px;height:${size}px;cursor:pointer;opacity:${freshness(p) === "recent" ? 1 : 0.75};z-index:${selected ? 3 : hub ? 2 : 1}`;
	const drop = document.createElement("div");
	drop.style.cssText = `width:100%;height:100%;background:${color};border:2px solid white;border-radius:50% 50% 50% 0;rotate:-45deg;box-shadow:0 2px 5px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center`;
	const icon = Math.round(size * 0.5);
	drop.innerHTML = `<svg viewBox="0 0 24 24" width="${icon}" height="${icon}" fill="none" stroke="white" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="rotate:45deg"><path d="${paths[categoryIcon(p.category)]}"/></svg>`;
	el.appendChild(drop);
	return el;
}
