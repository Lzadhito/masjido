import { createSignal, For, Show } from "solid-js";
import { categories, offers, type Place } from "#/data/places";
import { freshness } from "#/lib/freshness";
import { lang, t, tOther, type UiKey } from "#/lib/prefs";
import { pick } from "#/lib/text";
import { categoryIcon, Icon, offerIcon } from "./Icon";

/** Label in the chosen language with the other language small underneath, as on the mockup buttons. */
export function Bi(props: { k: UiKey }) {
	return (
		<span class="flex flex-col items-start leading-tight">
			<span>{t(props.k)}</span>
			<span class="text-[11px] font-normal opacity-80">{tOther(props.k)}</span>
		</span>
	);
}

/** "Prayer times (기도 시간)": one line with the other language in brackets. */
export function BiInline(props: { k: UiKey }) {
	return (
		<>
			{t(props.k)}{" "}
			<span class="font-normal text-stone-500">({tOther(props.k)})</span>
		</>
	);
}

/** Name in the chosen language, and the other language in brackets when the place has it. */
export function PlaceName(props: { place: Place; class?: string }) {
	const other = () =>
		lang() === "en" ? props.place.name.ko : props.place.name.en;
	return (
		<h2 class={props.class}>
			{pick(props.place.name, lang())}
			<Show when={other() && other() !== pick(props.place.name, lang())}>
				<span class="block text-[0.8em] font-medium text-stone-500">
					({other()})
				</span>
			</Show>
		</h2>
	);
}

export function Badges(props: { place: Place }) {
	const cat = () => categories.find((c) => c.id === props.place.category);
	const fresh = () => freshness(props.place);
	return (
		<div class="flex flex-wrap gap-1.5">
			<span
				class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold text-white"
				style={{ background: cat()?.color ?? "#57534e" }}
			>
				<Icon name={categoryIcon(props.place.category)} size={13} />
				{pick(cat()?.label ?? { en: props.place.category }, lang())}
			</span>
			<Show
				when={fresh() === "recent"}
				fallback={
					<span class="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
						<Icon name="info" size={13} />
						{t("checkInfo")}
					</span>
				}
			>
				<span class="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2 py-0.5 text-xs font-semibold text-white">
					<Icon name="check" size={13} />
					{t("verified")}
				</span>
			</Show>
			<Show when={props.place.ownership}>
				{(o) => (
					<span class="inline-flex items-center gap-1 rounded-full bg-orange-500 px-2 py-0.5 text-xs font-semibold text-white">
						<Icon name="pin" size={13} />
						{t(o())}
					</span>
				)}
			</Show>
		</div>
	);
}

/** Short tags for cards: offers, then Jumu'ah. */
export function tags(p: Place): string[] {
	const out = offers
		.filter((o) => p.community?.offers?.includes(o.id))
		.sort((a, b) => a.order - b.order)
		.map((o) => pick(o.label, lang()));
	if (p.jumuah?.length) out.push(`${t("jumuah")} ${p.jumuah.join(", ")}`);
	return out;
}

export function Tags(props: { place: Place; max?: number }) {
	return (
		<Show when={tags(props.place).length}>
			<div class="flex flex-wrap gap-1.5">
				<For each={tags(props.place).slice(0, props.max ?? 99)}>
					{(x) => (
						<span class="rounded-md bg-emerald-50 px-2 py-0.5 text-xs text-emerald-900">
							#{x.replace(/\s+/g, " ")}
						</span>
					)}
				</For>
			</div>
		</Show>
	);
}

export function OfferChips(props: { place: Place }) {
	const list = () =>
		offers
			.filter((o) => props.place.community?.offers?.includes(o.id))
			.sort((a, b) => a.order - b.order);
	return (
		<div class="flex flex-wrap gap-2">
			<For each={list()}>
				{(o) => (
					<span class="inline-flex items-center gap-1.5 rounded-lg bg-stone-100 px-2.5 py-1 text-sm text-stone-800">
						<span class="text-emerald-700">
							<Icon name={offerIcon(o.id)} size={15} />
						</span>
						{pick(o.label, lang())}
					</span>
				)}
			</For>
			<Show when={props.place.station}>
				{(s) => (
					<span class="inline-flex items-center gap-1.5 rounded-lg bg-stone-100 px-2.5 py-1 text-sm text-stone-800">
						<span class="text-emerald-700">
							<Icon name="train" size={15} />
						</span>
						{t("nearStation", { s: pick(s(), lang()) })}
					</span>
				)}
			</Show>
		</div>
	);
}

async function copyText(s: string): Promise<boolean> {
	try {
		await navigator.clipboard.writeText(s);
		return true;
	} catch {
		return false;
	}
}

/** Copy button that says "Copied" for a moment. */
export function CopyButton(props: {
	text: string;
	label?: UiKey;
	class?: string;
}) {
	const [done, setDone] = createSignal(false);
	return (
		<button
			type="button"
			class={
				props.class ??
				"inline-flex shrink-0 items-center gap-1 rounded-md border border-stone-300 bg-white px-2 py-1 text-xs text-stone-700"
			}
			onClick={async () => {
				if (await copyText(props.text)) {
					setDone(true);
					setTimeout(() => setDone(false), 1500);
				}
			}}
		>
			<Icon name={done() ? "check" : "copy"} size={14} />
			{done() ? t("copied") : t(props.label ?? "copy")}
		</button>
	);
}

/** Collapsible Korean address for showing a taxi driver, with a copy button. */
export function KoreanAddress(props: { place: Place }) {
	const [open, setOpen] = createSignal(false);
	return (
		<Show when={props.place.address.ko}>
			{(ko) => (
				<div class="rounded-lg border border-stone-200 bg-stone-50 text-sm">
					<button
						type="button"
						class="flex w-full items-center gap-1.5 px-3 py-2 text-left text-stone-700"
						aria-expanded={open() ? "true" : "false"}
						onClick={() => setOpen(!open())}
					>
						<span class={["transition-transform", { "-rotate-90": !open() }]}>
							<Icon name="down" size={16} />
						</span>
						{t("showKoAddr")}
					</button>
					<Show when={open()}>
						<div class="flex items-center justify-between gap-2 border-t border-stone-200 px-3 py-2">
							<span class="text-base font-medium text-stone-900" lang="ko">
								{ko()}
							</span>
							<CopyButton text={ko()} />
						</div>
					</Show>
				</div>
			)}
		</Show>
	);
}
