import { createMemo, createSignal, For, Show } from "solid-js";
import type { Place, prayers } from "#/data/places";
import { freshness } from "#/lib/freshness";
import { calcPrayerTimes, nextPrayer } from "#/lib/prayerCalc";
import { mergePrayerTimes } from "#/lib/prayerTimes";
import { lang, t } from "#/lib/prefs";
import { pick } from "#/lib/text";
import { Icon } from "./Icon";
import { BiInline, OfferChips } from "./ui";

export function HoursNote(props: { place: Place }) {
	return (
		<Show when={props.place.hoursNote}>
			{(n) => <p class="-mt-2 text-sm text-stone-600">{pick(n(), lang())}</p>}
		</Show>
	);
}

export function AccessNote(props: { place: Place }) {
	return (
		<Show when={props.place.accessNotes}>
			{(n) => (
				<p class="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
					{pick(n(), lang())}
				</p>
			)}
		</Show>
	);
}

/**
 * Everything below the name, address and buttons: prayer times, facilities, programs,
 * verification and the report form. Shared by the place page and the Explore sheet.
 * Returns a fragment, so the parent's flex gap spaces it.
 */
export function PlaceDetailBody(props: { place: Place }) {
	const p = () => props.place;
	const [reporting, setReporting] = createSignal(false);
	const isPrayer = () => ["masjid", "musalla"].includes(p().category);
	const times = createMemo(() =>
		mergePrayerTimes(calcPrayerTimes(new Date(), p()), p().prayerTimes),
	);
	const next = createMemo(() =>
		nextPrayer(
			Object.fromEntries(times().map((x) => [x.prayer, x.time])) as Record<
				(typeof prayers)[number],
				string
			>,
			new Date(),
		),
	);
	return (
		<>
			<Show when={isPrayer()}>
				<div class="rounded-xl border border-stone-200 p-3">
					<h3 class="mb-2 font-bold">
						<BiInline k="prayerTimes" />
					</h3>
					<div class="grid grid-cols-5 gap-1.5">
						<For each={times()}>
							{(x) => (
								<div
									class={[
										"rounded-lg border py-1.5 text-center",
										x.prayer === next().prayer
											? "border-orange-300 bg-orange-50 text-orange-700"
											: "border-stone-200 text-stone-800",
									]}
								>
									<div class="text-xs">{t(x.prayer)}</div>
									<div class="text-[15px] font-semibold">{x.time}</div>
								</div>
							)}
						</For>
					</div>
					<p class="mt-2 text-xs text-stone-500">
						<Show when={p().prayerTimes} fallback={t("calcTimes")}>
							{t("masjidTimes", { date: p().prayerTimesUpdated ?? "" })}
						</Show>
					</p>
					<Show when={p().jumuah?.length}>
						<p class="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-orange-50 px-2.5 py-1 text-sm text-orange-800">
							<Icon name="mosque" size={15} />
							{t("jumuahFull")}: {p().jumuah?.join(", ")}
						</p>
					</Show>
				</div>
			</Show>

			<Show when={p().community?.offers?.length || p().station}>
				<div>
					<h3 class="mb-2 font-bold">
						<BiInline k="facilities" />
					</h3>
					<OfferChips place={p()} />
				</div>
			</Show>

			<Show when={p().community?.programs?.length}>
				<div>
					<h3 class="mb-1 font-bold">{t("programs")}</h3>
					<ul class="list-disc pl-5 text-sm text-stone-700">
						<For each={p().community?.programs}>
							{(x) => <li>{pick(x, lang())}</li>}
						</For>
					</ul>
				</div>
			</Show>

			<p class="text-xs text-stone-500">
				{p().verified && freshness(p()) !== "never"
					? t("verifiedOn", {
							date: p().verified?.date ?? "",
							by: p().verified?.by ?? "",
						})
					: t("unverified")}
			</p>

			<div class="flex items-center justify-between gap-2 border-t border-stone-200 pt-3">
				<Show when={p().phone} fallback={<span />}>
					{(ph) => (
						<a
							href={`tel:${ph().replace(/\s/g, "")}`}
							class="inline-flex items-center gap-1.5 font-semibold text-stone-900"
						>
							<Icon name="phone" size={16} />
							{ph()}
						</a>
					)}
				</Show>
				<button
					type="button"
					class="rounded-lg border border-stone-300 px-3 py-1.5 text-sm text-stone-700"
					onClick={() => setReporting(!reporting())}
				>
					{t("reportEdit")}
				</button>
			</div>
			<Show when={reporting()}>
				<div class="rounded-xl bg-stone-50 p-3">
					<label class="text-sm font-medium" for="report-note">
						{t("reportTitle")}
					</label>
					<textarea
						id="report-note"
						rows={3}
						maxlength={500}
						class="mt-1 w-full rounded-lg border border-stone-300 p-2 text-sm"
					/>
					<button
						type="button"
						disabled
						class="mt-2 w-full rounded-lg bg-stone-300 py-2 text-sm font-semibold text-stone-600"
					>
						{t("send")}
					</button>
					<p class="mt-1 text-xs text-stone-500">{t("notLive")}</p>
				</div>
			</Show>
		</>
	);
}
