import { For, Show } from "solid-js";
import { Icon, type IconName } from "#/components/Icon";
import TabBar from "#/components/TabBar";
import {
	lang,
	type MapApp,
	mapApp,
	saved,
	setLang,
	setMapApp,
	t,
	tOther,
} from "#/lib/prefs";

// No visitor login before Ramadan (ADR 010): this is the Profile tab without an account. Kakao login comes later.
function Row(props: {
	icon: IconName;
	label: string;
	sub?: string;
	href?: string;
}) {
	return (
		<a href={props.href} class="flex items-center gap-3 px-4 py-3.5">
			<span class="text-emerald-700">
				<Icon name={props.icon} size={20} />
			</span>
			<span class="flex-1">
				<span class="block text-[15px] text-stone-900">{props.label}</span>
				<Show when={props.sub}>
					<span class="block text-xs text-stone-500">{props.sub}</span>
				</Show>
			</span>
			<Show when={props.href}>
				<span class="text-stone-400">
					<Icon name="chevron" size={18} />
				</span>
			</Show>
		</a>
	);
}

function Segmented<T extends string>(props: {
	value: T;
	options: { id: T; label: string }[];
	onChange: (v: T) => void;
}) {
	return (
		<div class="flex rounded-lg bg-stone-100 p-1">
			<For each={props.options}>
				{(o) => (
					<button
						type="button"
						class={[
							"flex-1 rounded-md py-1.5 text-sm",
							props.value === o.id
								? "bg-white font-semibold shadow-sm"
								: "text-stone-600",
						]}
						aria-pressed={props.value === o.id ? "true" : "false"}
						onClick={() => props.onChange(o.id)}
					>
						{o.label}
					</button>
				)}
			</For>
		</div>
	);
}

export default function Settings() {
	const maps: { id: MapApp; label: string }[] = [
		{ id: "kakao", label: "KakaoMap" },
		{ id: "naver", label: "Naver Map" },
		{ id: "google", label: "Google Maps" },
	];
	return (
		<main class="mx-auto min-h-screen max-w-md bg-stone-100 pb-24">
			<header class="sticky top-0 z-10 border-b border-stone-200 bg-white pt-[env(safe-area-inset-top)]">
				<h1 class="py-3 text-center text-lg font-bold">
					{t("settings")}{" "}
					<span class="font-medium text-stone-500">({tOther("settings")})</span>
				</h1>
			</header>
			<div class="flex flex-col gap-5 p-4">
				<div class="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm">
					<div class="grid size-14 place-items-center rounded-full bg-emerald-50 text-emerald-700">
						<Icon name="mosque" size={28} />
					</div>
					<div class="flex-1">
						<p class="text-lg font-bold">Masjido</p>
						<p class="text-xs text-stone-500">{t("noAccount")}</p>
					</div>
				</div>

				<a
					href="/saved"
					class="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm"
				>
					<span class="text-sm text-stone-600">
						{t("savedSpots")} ({tOther("savedSpots")})
					</span>
					<span class="flex items-center gap-1.5 text-2xl font-bold">
						<span class="text-emerald-700">
							<Icon name="bookmark" size={22} fill />
						</span>
						{saved().length}
					</span>
				</a>

				<section>
					<h2 class="mb-2 font-semibold">{t("prefsSection")}</h2>
					<div class="flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-sm">
						<div>
							<p class="mb-1.5 flex items-center gap-2 text-sm text-stone-700">
								<Icon name="globe" size={16} />
								{t("language")}
							</p>
							<Segmented
								value={lang()}
								options={[
									{ id: "en", label: "English" },
									{ id: "ko", label: "한국어" },
								]}
								onChange={setLang}
							/>
						</div>
						<div>
							<p class="mb-1.5 flex items-center gap-2 text-sm text-stone-700">
								<Icon name="compass" size={16} />
								{t("mapAppLabel")}
							</p>
							<Segmented value={mapApp()} options={maps} onChange={setMapApp} />
						</div>
					</div>
				</section>

				<section>
					<h2 class="mb-2 font-semibold">{t("legalSection")}</h2>
					<div class="divide-y divide-stone-100 rounded-2xl bg-white shadow-sm">
						<Row icon="shield" label={t("privacy")} />
						<Row icon="doc" label={t("terms")} />
						<Row icon="info" label={t("version")} sub="v0.1.0 (preview)" />
					</div>
				</section>
			</div>
			<TabBar />
		</main>
	);
}
