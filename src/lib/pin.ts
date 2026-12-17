import type { Category, Place } from "#/data/places";
import { freshness } from "./freshness";

const DOME =
	'<svg viewBox="0 0 24 24" width="18" height="18" fill="white"><path d="M12 3c-1 2-1 3-1 3-3 1-5 4-5 7h12c0-3-2-6-5-7 0 0 0-1-1-3zM5 14h14v6H5z"/></svg>';

/** Pin: masjid = larger rounded square with a dome; others = small circle. Mark: check = recent, ! = stale/never. */
export function pinEl(
	p: Place,
	selected: boolean,
	categories: Category[],
): HTMLElement {
	const hub = p.category === "masjid";
	const f = freshness(p);
	const color = categories.find((c) => c.id === p.category)?.color ?? "#57534e";
	const el = document.createElement("div");
	const size = hub ? 34 : 20;
	// The map positions this element and owns its `transform`: set neither here.
	el.style.cssText = `width:${size}px;height:${size}px;background:${color};border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;border-radius:${hub ? "10px" : "50%"};opacity:${f === "recent" ? 1 : 0.6};scale:${selected ? 1.35 : 1};transition:scale .15s`;
	if (hub) el.innerHTML = DOME;
	const mark = document.createElement("span");
	mark.textContent = f === "recent" ? "✓" : "!";
	mark.style.cssText = `position:absolute;right:-6px;top:-6px;width:13px;height:13px;border-radius:50%;background:${f === "recent" ? "#059669" : "#f59e0b"};color:white;font:700 9px/13px sans-serif;text-align:center;border:1px solid white`;
	el.appendChild(mark);
	return el;
}
