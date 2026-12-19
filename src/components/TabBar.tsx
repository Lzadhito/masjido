import { useLocation } from "@solidjs/router";
import { For } from "solid-js";
import { t, type UiKey } from "#/lib/prefs";
import { Icon, type IconName } from "./Icon";

const tabs: { href: string; icon: IconName; label: UiKey }[] = [
	{ href: "/", icon: "map", label: "explore" },
	{ href: "/saved", icon: "bookmark", label: "savedTab" },
	{ href: "/add", icon: "plus", label: "addPlace" },
	{ href: "/settings", icon: "gear", label: "settings" },
];

export default function TabBar() {
	const loc = useLocation();
	return (
		<nav class="fixed inset-x-0 bottom-0 z-30 mx-auto flex max-w-md border-t border-stone-200 bg-white pb-[env(safe-area-inset-bottom)]">
			<For each={tabs}>
				{(tab) => (
					<a
						href={tab.href}
						class={[
							"flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px]",
							loc.pathname === tab.href
								? "font-semibold text-emerald-700"
								: "text-stone-500",
						]}
					>
						<Icon
							name={tab.icon}
							size={22}
							fill={tab.icon === "bookmark" && loc.pathname === tab.href}
						/>
						{t(tab.label)}
					</a>
				)}
			</For>
		</nav>
	);
}
