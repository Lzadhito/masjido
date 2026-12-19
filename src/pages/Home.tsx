import {
	createMemo,
	createSignal,
	Errored,
	For,
	Loading,
	lazy,
	onSettled,
	Show,
} from "solid-js";
import { groupIcon, Icon } from "#/components/Icon";
import PlaceSheet from "#/components/PlaceSheet";
import TabBar from "#/components/TabBar";
import { categories, filterGroups, places } from "#/data/places";
import { filterPlaces } from "#/lib/filter";
import { chips } from "#/lib/filterGroups";
import {
	calcPrayerTimes,
	compassPoint,
	nextPrayer,
	qibla,
} from "#/lib/prayerCalc";
import { here, lang, locate, locState, SEOUL, t } from "#/lib/prefs";
import { pick } from "#/lib/text";

// Its own chunk, so MapLibre stays off the first screen.
const PlaceMap = lazy(() => import("#/components/PlaceMap"));

export default function Home() {
	const [group, setGroup] = createSignal<string | undefined>(undefined);
	const [q, setQ] = createSignal("");
	const [selected, setSelected] = createSignal<string | undefined>(undefined);
	// Height of the sheet's peek and whether it is fully open, so the map controls follow it.
	const [peekH, setPeekH] = createSignal(0);
	const [sheetOpen, setSheetOpen] = createSignal(false);
	const [now, setNow] = createSignal(new Date());
	const [focus, setFocus] = createSignal<
		{ lat: number; lng: number; pin?: boolean } | undefined
	>(undefined);

	onSettled(() => {
		const id = setInterval(() => setNow(new Date()), 30_000);
		return () => clearInterval(id);
	});

	const groupChips = createMemo(() => chips(filterGroups, categories));
	const cats = () => groupChips().find((c) => c.id === group())?.categories;
	const visible = createMemo(() => filterPlaces(places, { cats: cats() }));
	const results = createMemo(() =>
		q().trim()
			? filterPlaces(places, { q: q(), from: here() }).slice(0, 6)
			: [],
	);
	const from = () => here() ?? SEOUL;
	// Nothing is selected until a pin or search result is tapped, so the place card starts closed.
	const current = createMemo(() => {
		const id = selected();
		return id ? visible().find((p) => p.id === id) : undefined;
	});
	const times = createMemo(() => calcPrayerTimes(now(), from()));
	const next = createMemo(() => nextPrayer(times(), now()));
	const bearing = createMemo(() => qibla(from()));

	const pickResult = (id: string) => {
		const p = places.find((x) => x.id === id);
		setQ("");
		setGroup(undefined);
		setSelected(id);
		if (p) setFocus({ lat: p.lat, lng: p.lng, pin: true });
	};

	return (
		<main class="fixed inset-0 mx-auto max-w-md overflow-hidden bg-stone-100">
			<div class="absolute inset-x-0 top-0 bottom-[60px]">
				<Errored
					fallback={
						<div class="absolute inset-0 grid place-items-center p-6 text-center text-sm">
							{t("mapUnavailable")}
						</div>
					}
				>
					<Loading fallback={<div class="absolute inset-0 bg-stone-200" />}>
						<PlaceMap
							places={visible()}
							selected={current()?.id}
							onSelect={setSelected}
							onClear={() => setSelected(undefined)}
							focus={focus() ?? here()}
						/>
					</Loading>
				</Errored>
			</div>

			{/* Search and chips */}
			{/* The overlays let taps through to the map, except on their own controls. */}
			<div class="pointer-events-none absolute inset-x-0 top-0 z-20 p-3 pt-[calc(0.75rem+env(safe-area-inset-top))] *:pointer-events-auto">
				<label class="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2.5 shadow-sm">
					<span class="text-stone-500">
						<Icon name="search" size={18} />
					</span>
					<input
						type="search"
						class="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-stone-400"
						placeholder={t("searchPh")}
						value={q()}
						onInput={(e) => setQ(e.currentTarget.value)}
					/>
				</label>
				<Show when={results().length}>
					<ul class="mt-1 divide-y divide-stone-100 overflow-hidden rounded-xl bg-white shadow-lg">
						<For each={results()}>
							{(p) => (
								<li>
									<button
										type="button"
										class="flex w-full flex-col px-3 py-2 text-left"
										onClick={() => pickResult(p.id)}
									>
										<span class="font-medium">{pick(p.name, lang())}</span>
										<span class="text-xs text-stone-500">
											{pick(p.area, lang())}
										</span>
									</button>
								</li>
							)}
						</For>
					</ul>
				</Show>
				<Show when={q().trim() && !results().length}>
					<p class="mt-1 rounded-xl bg-white p-3 text-sm text-stone-600 shadow">
						{t("empty")}
					</p>
				</Show>
				<div class="pointer-events-none! mt-2 flex flex-wrap gap-1.5 *:pointer-events-auto">
					<button
						type="button"
						class={[
							"rounded-full px-3.5 py-1.5 text-sm font-medium shadow-sm",
							group()
								? "border border-stone-200 bg-white text-stone-800"
								: "bg-emerald-700 text-white",
						]}
						onClick={() => {
							setGroup(undefined);
							setSelected(undefined);
						}}
					>
						{t("allPlaces")}
					</button>
					<For each={groupChips()}>
						{(c) => (
							<button
								type="button"
								class={[
									"inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium shadow-sm",
									group() === c.id
										? "bg-emerald-700 text-white"
										: "border border-stone-200 bg-white text-stone-800",
								]}
								onClick={() => {
									setGroup(group() === c.id ? undefined : c.id);
									setSelected(undefined);
								}}
							>
								<Icon name={groupIcon(c.id)} size={15} />
								{pick(c.label, lang())}
							</button>
						)}
					</For>
				</div>
			</div>

			{/* Bottom: qibla, next prayer, locate, place card */}
			<div
				class={[
					"pointer-events-none absolute inset-x-0 z-20 flex flex-col transition-opacity *:pointer-events-auto",
					sheetOpen() && "invisible opacity-0",
				]}
				style={{ bottom: `${60 + (current() ? peekH() : 0)}px` }}
			>
				<div class="pointer-events-none! flex items-end justify-between px-3 pb-3 *:pointer-events-auto">
					<div class="relative grid size-[88px] place-items-center rounded-full border border-stone-200 bg-white/95 shadow-md">
						<span class="absolute top-1 text-[10px] font-bold text-stone-500">
							N
						</span>
						<span
							class="absolute inset-0 grid place-items-center"
							style={{ rotate: `${bearing()}deg` }}
						>
							<span class="absolute top-2 h-0 w-0 border-x-[5px] border-b-[9px] border-x-transparent border-b-emerald-700" />
						</span>
						<span class="text-center leading-tight">
							<span class="block text-lg font-bold">
								{Math.round(bearing())}°
							</span>
							<span class="block text-[11px] font-semibold text-stone-600">
								{compassPoint(bearing())}
							</span>
							<span class="block text-[10px] text-stone-500">
								{t("qiblaLabel")}
							</span>
						</span>
					</div>
					<div class="flex flex-col items-end gap-2">
						<button
							type="button"
							class="grid size-11 place-items-center rounded-full bg-white text-stone-700 shadow-md"
							aria-label={t("nearMe")}
							onClick={() => {
								// The map follows the location once it arrives.
								setFocus(undefined);
								locate();
							}}
						>
							<Icon name="locate" size={20} />
						</button>
						<div class="flex items-center gap-2 rounded-xl bg-white/95 px-3 py-2 shadow-md">
							<span class="text-emerald-700">
								<Icon name="mosque" size={26} />
							</span>
							<span class="leading-tight">
								<span class="block text-[15px] font-semibold">
									{t(next().prayer)} {next().time}
								</span>
								<span class="block text-right text-xs text-stone-500">
									-{String(Math.floor(next().minutes / 60)).padStart(2, "0")}:
									{String(next().minutes % 60).padStart(2, "0")}
								</span>
							</span>
						</div>
					</div>
				</div>
				<Show when={locState() === "denied" || locState() === "unavailable"}>
					<p class="mx-3 mb-2 rounded-lg bg-white/95 p-2 text-xs text-stone-600 shadow">
						{locState() === "denied" ? t("locDenied") : t("locUnavailable")}
					</p>
				</Show>
			</div>

			<Show when={current()}>
				{(p) => (
					<PlaceSheet
						place={p()}
						onPeekHeight={setPeekH}
						onExpandedChange={setSheetOpen}
					/>
				)}
			</Show>

			<TabBar />
		</main>
	);
}
