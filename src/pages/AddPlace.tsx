import TabBar from "#/components/TabBar";
import { t, tOther } from "#/lib/prefs";

// Add Place is a suggestion to admins, no login (ADR 010). Sending needs the live database (submit_report-style RPC).
export default function AddPlace() {
	return (
		<main class="mx-auto min-h-screen max-w-md bg-stone-100 pb-24">
			<header class="sticky top-0 z-10 border-b border-stone-200 bg-white pt-[env(safe-area-inset-top)]">
				<h1 class="py-3 text-center text-lg font-bold">
					{t("suggestTitle")}{" "}
					<span class="font-medium text-stone-500">
						({tOther("suggestTitle")})
					</span>
				</h1>
			</header>
			<form
				class="m-4 flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm"
				onSubmit={(e) => e.preventDefault()}
			>
				<p class="text-sm text-stone-600">{t("suggestBody")}</p>
				<label class="text-sm font-medium">
					{t("suggestName")}
					<input class="mt-1 w-full rounded-lg border border-stone-300 p-2.5 font-normal" />
				</label>
				<label class="text-sm font-medium">
					{t("suggestWhere")}
					<input class="mt-1 w-full rounded-lg border border-stone-300 p-2.5 font-normal" />
				</label>
				<label class="text-sm font-medium">
					{t("suggestNote")}
					<textarea
						rows={4}
						class="mt-1 w-full rounded-lg border border-stone-300 p-2.5 font-normal"
					/>
				</label>
				<button
					type="submit"
					disabled
					class="rounded-xl bg-stone-300 py-3 font-semibold text-stone-600"
				>
					{t("send")}
				</button>
				<p class="text-xs text-stone-500">{t("notLive")}</p>
			</form>
			<TabBar />
		</main>
	);
}
