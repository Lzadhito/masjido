import { useNavigate, useParams } from "@solidjs/router";
import { createMemo, createSignal, For, Show } from "solid-js";
import { Icon } from "#/components/Icon";
import {
	Distance,
	directionsUrl,
	OpenText,
	SaveButton,
	Thumb,
} from "#/components/PlaceCard";
import ShareSheet from "#/components/ShareSheet";
import {
	Badges,
	Bi,
	BiInline,
	KoreanAddress,
	OfferChips,
	PlaceName,
} from "#/components/ui";
import { places, type prayers } from "#/data/places";
import { freshness } from "#/lib/freshness";
import { calcPrayerTimes, nextPrayer } from "#/lib/prayerCalc";
import { mergePrayerTimes } from "#/lib/prayerTimes";
import { here, lang, t } from "#/lib/prefs";
import { pick } from "#/lib/text";

export default function Place() {
	const params = useParams();
	const navigate = useNavigate();
	const place = createMemo(() => places.find((p) => p.id === params.id));
	const [sharing, setSharing] = createSignal(false);
	const [reporting, setReporting] = createSignal(false);

	return (
		<Show
			when={place()}
			fallback={
				<main class="mx-auto max-w-md p-4">
					<a class="underline" href="/">
						{t("back")}
					</a>
					<p class="mt-4">{t("notFound")}</p>
				</main>
			}
		>
			{(p) => {
				const isPrayer = () => ["masjid", "musalla"].includes(p().category);
				const times = createMemo(() =>
					mergePrayerTimes(calcPrayerTimes(new Date(), p()), p().prayerTimes),
				);
				const next = createMemo(() =>
					nextPrayer(
						Object.fromEntries(
							times().map((x) => [x.prayer, x.time]),
						) as Record<(typeof prayers)[number], string>,
						new Date(),
					),
				);
				return (
					<main class="mx-auto min-h-screen max-w-md bg-stone-100 pb-24">
						<div class="relative">
							<Thumb place={p()} class="h-56 w-full" />
							<div class="absolute inset-x-0 top-0 flex justify-between p-3 pt-[calc(0.75rem+env(safe-area-inset-top))]">
								<button
									type="button"
									class="grid size-10 place-items-center rounded-full bg-white/90 text-stone-800 shadow"
									aria-label={t("back")}
									onClick={() =>
										history.length > 1 ? history.back() : navigate("/")
									}
								>
									<Icon name="back" size={22} />
								</button>
								<SaveButton
									id={p().id}
									class="grid size-10 place-items-center rounded-full bg-white/90 text-emerald-700 shadow"
								/>
							</div>
						</div>

						<section class="relative -mt-5 flex flex-col gap-3 rounded-t-2xl bg-white p-4">
							<div class="mx-auto h-1 w-10 rounded-full bg-stone-300" />
							<PlaceName
								place={p()}
								class="text-2xl font-bold leading-tight text-stone-900"
							/>
							<Badges place={p()} />
							<p class="flex flex-wrap gap-x-1 text-sm">
								<Distance place={p()} />
								<Show when={here() && p().openingHours}>
									<span class="text-stone-400">•</span>
								</Show>
								<OpenText place={p()} />
							</p>
							<Show when={p().hoursNote}>
								{(n) => (
									<p class="-mt-2 text-sm text-stone-600">
										{pick(n(), lang())}
									</p>
								)}
							</Show>
							<p class="flex items-start gap-1.5 text-[15px] text-stone-800">
								<span class="mt-0.5 text-stone-500">
									<Icon name="pin" size={16} />
								</span>
								{pick(p().address, lang())}
							</p>
							<KoreanAddress place={p()} />
							<Show when={p().accessNotes}>
								{(n) => (
									<p class="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
										{pick(n(), lang())}
									</p>
								)}
							</Show>
							<div class="flex gap-2">
								<a
									href={directionsUrl(p())}
									target="_blank"
									rel="noopener"
									class="flex flex-[1.6] items-center justify-center gap-2 rounded-xl bg-emerald-700 px-3 py-3 font-semibold text-white"
								>
									<Icon name="compass" size={20} />
									<Bi k="directions" />
								</a>
								<button
									type="button"
									onClick={() => setSharing(true)}
									class="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-emerald-700 px-3 py-2.5 font-semibold text-emerald-700"
								>
									<Icon name="share" size={18} />
									<Bi k="share" />
								</button>
							</div>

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
						</section>
						<Show when={sharing()}>
							<ShareSheet place={p()} onClose={() => setSharing(false)} />
						</Show>
					</main>
				);
			}}
		</Show>
	);
}
