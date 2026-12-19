import { Show } from "solid-js";
import { categories, type Place } from "#/data/places";
import { distanceKm, formatKm } from "#/lib/geo";
import { openState } from "#/lib/hours";
import { mapLinks } from "#/lib/mapLinks";
import { here, lang, mapApp, saved, t, toggleSaved } from "#/lib/prefs";
import { pick } from "#/lib/text";
import { categoryIcon, Icon } from "./Icon";
import { Badges, Bi, KoreanAddress, PlaceName, Tags } from "./ui";

const dayKo: Record<string, string> = {
	mon: "월",
	tue: "화",
	wed: "수",
	thu: "목",
	fri: "금",
	sat: "토",
	sun: "일",
};
const dayEn: Record<string, string> = {
	mon: "Mon",
	tue: "Tue",
	wed: "Wed",
	thu: "Thu",
	fri: "Fri",
	sat: "Sat",
	sun: "Sun",
};

/** "Open now (Closes 22:00)", "Closed · Opens Sat 05:00", or nothing when hours are unknown. */
export function OpenText(props: { place: Place }) {
	const s = () => openState(props.place.openingHours, new Date());
	return (
		<Show when={s().status !== "unknown"}>
			{(() => {
				const st = s();
				if (st.status === "open")
					return (
						<span>
							<span class="font-medium text-emerald-600">
								{st.until ? t("openNow") : t("open24h")}
							</span>
							<Show when={st.until}>
								{(u) => (
									<span class="text-stone-600">
										{" "}
										({t("closesAt", { time: u() })})
									</span>
								)}
							</Show>
						</span>
					);
				if (st.status === "closed")
					return (
						<span>
							<span class="font-medium text-red-600">{t("closedNow")}</span>
							<Show when={st.next}>
								{(n) => (
									<span class="text-stone-600">
										{" · "}
										{t("opensAt", {
											day: (lang() === "ko" ? dayKo : dayEn)[n().day],
											time: n().time,
										})}
									</span>
								)}
							</Show>
						</span>
					);
				return null;
			})()}
		</Show>
	);
}

export function Distance(props: { place: Place }) {
	return (
		<Show when={here()}>
			{(h) => <span>{formatKm(distanceKm(h(), props.place))}</span>}
		</Show>
	);
}

export const directionsUrl = (p: Place) => mapLinks(p)[mapApp()];

export function SaveButton(props: { id: string; class?: string }) {
	const on = () => saved().includes(props.id);
	return (
		<button
			type="button"
			class={props.class ?? "p-1 text-emerald-700"}
			aria-pressed={on() ? "true" : "false"}
			aria-label="Save"
			onClick={(e) => {
				e.preventDefault();
				e.stopPropagation();
				toggleSaved(props.id);
			}}
		>
			<Icon name="bookmark" size={22} fill={on()} />
		</button>
	);
}

export function Thumb(props: { place: Place; class?: string }) {
	const color = () =>
		categories.find((c) => c.id === props.place.category)?.color ?? "#57534e";
	return (
		<div
			class={["grid shrink-0 place-items-center text-white", props.class]}
			style={{
				background: `linear-gradient(135deg, ${color()}, ${color()}aa)`,
			}}
		>
			<Icon name={categoryIcon(props.place.category)} size={34} />
		</div>
	);
}

/** Card on the Explore sheet and in Saved spots. */
export default function PlaceCard(props: {
	place: Place;
	onShare?: () => void;
	/** Replaces the Details link, e.g. to expand the Explore sheet in place. */
	onDetails?: () => void;
	thumb?: boolean;
	koAddress?: boolean;
}) {
	return (
		<article class="flex flex-col gap-2.5">
			<div class="flex gap-3">
				<Show when={props.thumb}>
					<Thumb place={props.place} class="size-20 rounded-xl" />
				</Show>
				<div class="min-w-0 flex-1">
					<div class="flex items-start justify-between gap-2">
						<a href={`/places/${props.place.id}`} class="min-w-0">
							<PlaceName
								place={props.place}
								class="text-lg font-bold leading-snug text-stone-900"
							/>
						</a>
						<SaveButton id={props.place.id} />
					</div>
					<div class="mt-1">
						<Badges place={props.place} />
					</div>
				</div>
			</div>
			<p class="flex items-start gap-1 text-sm text-stone-700">
				<span class="mt-0.5 text-stone-500">
					<Icon name="pin" size={15} />
				</span>
				{pick(props.place.address, lang())}
			</p>
			<p class="flex flex-wrap gap-x-1 text-sm">
				<Distance place={props.place} />
				<Show when={here() && props.place.openingHours}>
					<span class="text-stone-400">•</span>
				</Show>
				<OpenText place={props.place} />
			</p>
			<Show when={props.koAddress}>
				<KoreanAddress place={props.place} />
			</Show>
			<Tags place={props.place} max={4} />
			<div class="flex gap-2">
				<a
					href={directionsUrl(props.place)}
					target="_blank"
					rel="noopener"
					class="flex flex-[1.6] items-center justify-center gap-2 rounded-xl bg-emerald-700 px-3 py-2.5 font-semibold text-white"
				>
					<Icon name="compass" size={20} />
					<Bi k="directions" />
				</a>
				<Show
					when={props.onShare}
					fallback={
						<Show
							when={props.onDetails}
							fallback={
								<a
									href={`/places/${props.place.id}`}
									class="flex flex-1 items-center justify-center gap-2 rounded-xl border border-stone-300 px-3 py-2.5 font-semibold text-stone-800"
								>
									<Icon name="doc" size={18} />
									{t("details")}
								</a>
							}
						>
							<button
								type="button"
								onClick={() => props.onDetails?.()}
								class="flex flex-1 items-center justify-center gap-2 rounded-xl border border-stone-300 px-3 py-2.5 font-semibold text-stone-800"
							>
								<Icon name="doc" size={18} />
								{t("details")}
							</button>
						</Show>
					}
				>
					<button
						type="button"
						onClick={() => props.onShare?.()}
						class="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-emerald-700 px-3 py-2 font-semibold text-emerald-700"
					>
						<Icon name="share" size={18} />
						<Bi k="share" />
					</button>
				</Show>
			</div>
		</article>
	);
}
