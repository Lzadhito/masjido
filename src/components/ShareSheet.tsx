import { Portal } from "@solidjs/web";
import { For, Show } from "solid-js";
import { categories, type Place } from "#/data/places";
import { freshness } from "#/lib/freshness";
import { lang, t, tOther } from "#/lib/prefs";
import { pick } from "#/lib/text";
import { Icon } from "./Icon";
import { CopyButton, tags } from "./ui";

export const placeUrl = (p: Place) => `${location.origin}/places/${p.id}`;

/** The message people paste into Kakao or WhatsApp: name in both languages, the taxi address, and the link. */
export function shareMessage(p: Place): string {
	const cat = categories.find((c) => c.id === p.category);
	const lines = [
		"[Masjido] Korea Muslim Map 🕌",
		p.name.ko && p.name.ko !== p.name.en
			? `${p.name.en} (${p.name.ko})`
			: p.name.en,
		`📍 ${pick(p.address, lang())}`,
	];
	if (p.address.ko && lang() !== "ko") lines.push(`(Taxi: ${p.address.ko})`);
	const facts = [
		`${freshness(p) === "recent" ? "✓ " : ""}${cat ? pick(cat.label, lang()) : ""}`,
		...tags(p),
	].filter(Boolean);
	lines.push(facts.join(" · "), "", t("shareIntro"), `👉 ${placeUrl(p)}`);
	return lines.join("\n");
}

const targets = (msg: string, url: string) => [
	{
		id: "kakao",
		label: "KakaoTalk",
		bg: "#FEE500",
		fg: "#3C1E1E",
		text: "TALK",
	},
	{
		id: "whatsapp",
		label: "WhatsApp",
		bg: "#25D366",
		fg: "#fff",
		text: "WA",
		href: `https://wa.me/?text=${encodeURIComponent(msg)}`,
	},
	{
		id: "telegram",
		label: "Telegram",
		bg: "#229ED9",
		fg: "#fff",
		text: "TG",
		href: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(msg)}`,
	},
	{
		id: "sms",
		label: "messages",
		bg: "#34C759",
		fg: "#fff",
		text: "SMS",
		href: `sms:?&body=${encodeURIComponent(msg)}`,
	},
];

export default function ShareSheet(props: {
	place: Place;
	onClose: () => void;
}) {
	const msg = () => shareMessage(props.place);
	// KakaoTalk has no plain web share link without an app key; the phone's own share sheet reaches it.
	const nativeShare = async () => {
		try {
			await navigator.share({
				title: props.place.name.en,
				text: msg(),
				url: placeUrl(props.place),
			});
		} catch {
			// Cancelled, or not supported: the copy buttons still work.
		}
	};
	return (
		<Portal mount={document.body}>
			<div class="fixed inset-0 z-50 flex items-end justify-center">
				<button
					type="button"
					class="absolute inset-0 bg-black/40"
					aria-label="Close"
					onClick={props.onClose}
				/>
				<div
					class="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]"
					role="dialog"
					aria-label={t("shareSpot")}
				>
					<div class="mx-auto mb-3 h-1 w-10 rounded-full bg-stone-300" />
					<div class="flex items-start justify-between">
						<div>
							<h2 class="text-lg font-bold">
								{t("shareSpot")}{" "}
								<span class="font-medium text-stone-500">
									({tOther("shareSpot")})
								</span>
							</h2>
							<p class="text-sm text-stone-500">
								{pick(props.place.name, lang())}
							</p>
						</div>
						<button
							type="button"
							class="rounded-full bg-stone-100 p-1.5"
							aria-label="Close"
							onClick={props.onClose}
						>
							<Icon name="close" size={18} />
						</button>
					</div>

					<div class="mt-3 rounded-xl border border-dashed border-emerald-300 bg-emerald-50/60 p-3">
						<p class="mb-1.5 text-sm font-semibold text-stone-800">
							{t("sharePreview")}
						</p>
						<pre class="whitespace-pre-wrap font-sans text-[13px] leading-snug text-stone-700">
							{msg()}
						</pre>
						<div class="mt-2 flex justify-end">
							<CopyButton
								text={msg()}
								label="copyMessage"
								class="inline-flex items-center gap-1 rounded-md border border-emerald-300 bg-white px-2 py-1 text-xs font-medium text-emerald-800"
							/>
						</div>
					</div>

					<div class="mt-4 flex justify-between">
						<For each={targets(msg(), placeUrl(props.place))}>
							{(x) => (
								<Show
									when={x.href}
									fallback={
										<button
											type="button"
											class="flex w-16 flex-col items-center gap-1 text-[11px] text-stone-700"
											onClick={nativeShare}
										>
											<span
												class="grid size-12 place-items-center rounded-2xl text-xs font-black"
												style={{ background: x.bg, color: x.fg }}
											>
												{x.text}
											</span>
											{x.label}
										</button>
									}
								>
									<a
										href={x.href}
										target="_blank"
										rel="noopener"
										class="flex w-16 flex-col items-center gap-1 text-[11px] text-stone-700"
									>
										<span
											class="grid size-12 place-items-center rounded-2xl text-xs font-black"
											style={{ background: x.bg, color: x.fg }}
										>
											{x.text}
										</span>
										{x.label === "messages" ? t("messages") : x.label}
									</a>
								</Show>
							)}
						</For>
						<button
							type="button"
							class="flex w-16 flex-col items-center gap-1 text-[11px] text-stone-700"
							onClick={nativeShare}
						>
							<span class="grid size-12 place-items-center rounded-2xl bg-stone-100 text-lg font-bold text-stone-600">
								···
							</span>
							{t("more")}
						</button>
					</div>

					<CopyButton
						text={placeUrl(props.place)}
						label="copyLink"
						class="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-stone-300 py-3 text-sm font-medium text-stone-800"
					/>
					<p class="mt-3 text-center text-xs text-stone-500">
						✨ {t("shareFooter")}
					</p>
				</div>
			</div>
		</Portal>
	);
}
