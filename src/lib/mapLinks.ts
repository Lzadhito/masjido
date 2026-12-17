import type { Place } from "#/data/places";

export function mapLinks(p: Place) {
	const name = encodeURIComponent(p.name.ko ?? p.name.en);
	return {
		// Google and Kakao use their documented URL formats (destination by coordinates).
		google: `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`,
		kakao: `https://map.kakao.com/link/to/${name},${p.lat},${p.lng}`,
		// shortcut: Naver searches by name, not exact coordinates; use its directions URL when cp2 picks the map provider.
		naver: `https://map.naver.com/p/search/${name}`,
	};
}
