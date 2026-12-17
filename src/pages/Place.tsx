import { useNavigate, useParams } from "@solidjs/router";
import { createMemo, createSignal, Show } from "solid-js";
import { Icon } from "#/components/Icon";
import {
	Distance,
	directionsUrl,
	OpenText,
	SaveButton,
	Thumb,
} from "#/components/PlaceCard";
import {
	AccessNote,
	HoursNote,
	PlaceDetailBody,
} from "#/components/PlaceDetail";
import ShareSheet from "#/components/ShareSheet";
import { Badges, Bi, KoreanAddress, PlaceName } from "#/components/ui";
import { places } from "#/data/places";
import { here, lang, t } from "#/lib/prefs";
import { pick } from "#/lib/text";

export default function Place() {
	const params = useParams();
	const navigate = useNavigate();
	const place = createMemo(() => places.find((p) => p.id === params.id));
	const [sharing, setSharing] = createSignal(false);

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
							<HoursNote place={p()} />
							<p class="flex items-start gap-1.5 text-[15px] text-stone-800">
								<span class="mt-0.5 text-stone-500">
									<Icon name="pin" size={16} />
								</span>
								{pick(p().address, lang())}
							</p>
							<KoreanAddress place={p()} />
							<AccessNote place={p()} />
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

							<PlaceDetailBody place={p()} />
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
