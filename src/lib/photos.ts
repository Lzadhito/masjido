const BASE = import.meta.env.VITE_SUPABASE_URL;

/** A stored path becomes a storage URL; a data URL (the demo keeps photos in the browser) is already a URL. */
export const photoUrl = (path: string) =>
	path.startsWith("data:")
		? path
		: `${BASE}/storage/v1/object/public/place-photos/${path}`;

/** Scale to at most 1280px and re-encode as JPEG. Re-encoding drops EXIF, so GPS data never gets uploaded. */
export async function resizePhoto(file: File, max = 1280): Promise<Blob> {
	const img = await createImageBitmap(file);
	const k = Math.min(1, max / Math.max(img.width, img.height));
	const c = document.createElement("canvas");
	c.width = Math.round(img.width * k);
	c.height = Math.round(img.height * k);
	c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
	return new Promise((ok, bad) =>
		c.toBlob(
			(b) => (b ? ok(b) : bad(new Error("encode failed"))),
			"image/jpeg",
			0.8,
		),
	);
}
