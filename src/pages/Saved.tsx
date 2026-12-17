import { createMemo, createSignal, For, Show } from "solid-js";
import { Icon } from "#/components/Icon";
import PlaceCard from "#/components/PlaceCard";
import ShareSheet from "#/components/ShareSheet";
import TabBar from "#/components/TabBar";
import { categories, filterGroups, places } from "#/data/places";
import { chips } from "#/lib/filterGroups";
import { lang, saved, t, tOther } from "#/lib/prefs";
import { pick } from "#/lib/text";

export default function Saved() {
	const [group, setGroup] = createSignal<string | undefined>(undefined);
	const [sharing, setSharing] = createSignal<string | undefined>(undefined);
	const groupChips = createMemo(() => chips(filterGroups, categories));
	const list = createMemo(() => {
		const cats = groupChips().find((c) => c.id === group())?.categories;
		// Most recently saved first.
		return [...saved()]
			.reverse()
			.map((id) => places.find((p) => p.id === id))
			.filter(
				(p) => p && (!cats || cats.includes(p.category)),
			) as typeof places;
	});
	const other = (l: { en: string; ko?: string }) =>
		lang() === "en" ? l.ko : l.en;

	return (
		<main class="mx-auto min-h-screen max-w-md bg-stone-100 pb-24">
			<header class="sticky top-0 z-10 border-b border-stone-200 bg-white pt-[env(safe-area-inset-top)]">
				<h1 class="py-3 text-center text-lg font-bold">
					{t("savedSpots")}{" "}
					<span class="font-medium text-stone-500">
						({tOther("savedSpots")})
					</span>
				</h1>
				<div class="flex gap-2 overflow-x-auto px-3 pb-3">
					<button
						type="button"
						class={[
							"shrink-0 rounded-full px-4 py-1.5 text-center text-sm leading-tight",
							group()
								? "border border-stone-300 bg-white text-stone-700"
								: "bg-emerald-700 font-semibold text-white",
						]}
						onClick={() => setGroup(undefined)}
					>
						<span class="block font-semibold">{t("allPlaces")}</span>
						<span class="block text-[11px] opacity-80">
							{tOther("allPlaces")}
						</span>
					</button>
					<For each={groupChips()}>
						{(c) => (
							<button
								type="button"
								class={[
									"shrink-0 rounded-full px-4 py-1.5 text-center text-sm leading-tight",
									group() === c.id
										? "bg-emerald-700 text-white"
										: "border border-stone-300 bg-white text-stone-700",
								]}
								onClick={() => setGroup(group() === c.id ? undefined : c.id)}
							>
								<span class="block font-semibold">{pick(c.label, lang())}</span>
								<Show when={other(c.label)}>
									<span class="block text-[11px] opacity-80">
										{other(c.label)}
									</span>
								</Show>
							</button>
						)}
					</For>
				</div>
			</header>
			<p class="px-4 pt-3 text-xs text-stone-500">{t("savedNote")}</p>
			<Show
				when={list().length}
				fallback={
					<div class="mx-4 mt-6 flex flex-col items-center gap-2 rounded-2xl bg-white p-6 text-center text-sm text-stone-600">
						<span class="text-emerald-700">
							<Icon name="bookmark" size={32} />
						</span>
						{t("savedEmpty")}
						<a
							href="/"
							class="mt-2 rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white"
						>
							{t("explore")}
						</a>
					</div>
				}
			>
				<div class="flex flex-col gap-3 p-3">
					<For each={list()}>
						{(p) => (
							<div class="rounded-2xl bg-white p-3 shadow-sm">
								<PlaceCard
									place={p}
									thumb
									koAddress
									onShare={() => setSharing(p.id)}
								/>
							</div>
						)}
					</For>
				</div>
			</Show>
			<Show
				when={sharing() ? places.find((p) => p.id === sharing()) : undefined}
			>
				{(p) => (
					<ShareSheet place={p()} onClose={() => setSharing(undefined)} />
				)}
			</Show>
			<TabBar />
		</main>
	);
}
