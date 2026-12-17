import { createEffect, createSignal, onSettled, Show } from "solid-js";
import type { Place } from "#/data/places";
import PlaceCard from "./PlaceCard";
import { AccessNote, HoursNote, PlaceDetailBody } from "./PlaceDetail";

/** Release past this distance, or faster than this speed (px/ms), to change snap point. */
const SNAP_DISTANCE = 60;
const SNAP_SPEED = 0.5;
/** Movement before a press counts as a drag, so taps on the card's buttons still work. */
const DRAG_SLOP = 6;

/**
 * Explore bottom sheet. It rests peeking above the tab bar with the place card; dragging
 * it up (or tapping Details) opens the full details, dragging down brings it back.
 * It fills the space above the tab bar and slides with translateY, so the card never reflows.
 */
export default function PlaceSheet(props: {
	place: Place;
	/** Height of the resting (peek) part, so the map controls can sit above it. */
	onPeekHeight?: (px: number) => void;
	onExpandedChange?: (open: boolean) => void;
}) {
	let sheet!: HTMLDivElement;
	let header!: HTMLDivElement;
	let panel!: HTMLDivElement;
	const [expanded, setExpanded] = createSignal(false);
	const [peekH, setPeekH] = createSignal(0);
	const [sheetH, setSheetH] = createSignal(0);
	const [dragY, setDragY] = createSignal<number | undefined>(undefined);

	let swallowClick = false;

	const restY = () => Math.max(0, sheetH() - peekH());
	const y = () => dragY() ?? (expanded() ? 0 : restY());

	const set = (open: boolean) => {
		setExpanded(open);
		props.onExpandedChange?.(open);
	};

	onSettled(() => {
		const measure = () => {
			setPeekH(header.offsetHeight);
			setSheetH(sheet.offsetHeight);
			props.onPeekHeight?.(header.offsetHeight);
		};
		measure();
		// A drag that ends on a button or link must not also click it.
		const stopClick = (e: Event) => {
			if (swallowClick) {
				e.preventDefault();
				e.stopPropagation();
			}
		};
		header.addEventListener("click", stopClick, true);
		const ro = new ResizeObserver(measure);
		ro.observe(header);
		ro.observe(sheet);
		return () => {
			ro.disconnect();
			header.removeEventListener("click", stopClick, true);
			props.onPeekHeight?.(0);
			props.onExpandedChange?.(false);
		};
	});

	// A different place starts at the peek again, scrolled to the top.
	createEffect(
		() => props.place.id,
		() => {
			set(false);
			if (panel) panel.scrollTop = 0;
		},
	);

	let start: { y: number; base: number; t: number; id: number } | undefined;
	let dragging = false;
	let last = { y: 0, t: 0 };

	const down = (e: PointerEvent) => {
		start = { y: e.clientY, base: y(), t: e.timeStamp, id: e.pointerId };
		last = { y: e.clientY, t: e.timeStamp };
		dragging = false;
	};
	const move = (e: PointerEvent) => {
		if (!start || e.pointerId !== start.id) return;
		const dy = e.clientY - start.y;
		if (!dragging) {
			if (Math.abs(dy) < DRAG_SLOP) return;
			dragging = true;
			header.setPointerCapture(e.pointerId);
		}
		last = { y: e.clientY, t: e.timeStamp };
		setDragY(Math.min(restY(), Math.max(0, start.base + dy)));
	};
	const up = (e: PointerEvent) => {
		if (!start || e.pointerId !== start.id) return;
		if (dragging) {
			const dy = e.clientY - start.y;
			const speed = (e.clientY - last.y) / Math.max(1, e.timeStamp - last.t);
			const fast = Math.abs(speed) > SNAP_SPEED;
			if (fast) set(speed < 0);
			else if (Math.abs(dy) > SNAP_DISTANCE) set(dy < 0);
			// Otherwise it springs back to where it was.
			swallowClick = true;
			setTimeout(() => {
				swallowClick = false;
			});
		}
		setDragY(undefined);
		start = undefined;
		dragging = false;
	};

	return (
		<div
			ref={(el) => (sheet = el)}
			class="pointer-events-none absolute inset-x-0 top-[calc(0.75rem+env(safe-area-inset-top))] bottom-[60px] z-30 overflow-hidden"
		>
			<div
				ref={(el) => (panel = el)}
				class={[
					"pointer-events-auto flex h-full flex-col rounded-t-2xl bg-white shadow-[0_-4px_16px_rgba(0,0,0,0.08)]",
					// Open, the whole sheet scrolls (the card scrolls away with it); closed, it only peeks.
					expanded() ? "overflow-y-auto overscroll-contain" : "overflow-hidden",
					dragY() === undefined && "transition-transform duration-200 ease-out",
				]}
				style={{ transform: `translateY(${y()}px)` }}
			>
				<div
					ref={(el) => (header = el)}
					class={[
						"shrink-0 px-4 pt-2 pb-4",
						// Closed, the whole card drags. Open, only the handle does, so the card still scrolls.
						expanded() ? "touch-pan-y" : "touch-none",
					]}
					onPointerDown={down}
					onPointerMove={move}
					onPointerUp={up}
					onPointerCancel={up}
				>
					<button
						type="button"
						class="mx-auto mb-3 block h-5 w-16 touch-none py-2"
						aria-label={expanded() ? "Collapse" : "Expand"}
						aria-expanded={expanded() ? "true" : "false"}
						onClick={() => set(!expanded())}
					>
						<span class="mx-auto block h-1 w-10 rounded-full bg-stone-300" />
					</button>
					<PlaceCard place={props.place} onDetails={() => set(true)} />
				</div>
				<div class="flex flex-col gap-3 px-4 pb-6" inert={!expanded()}>
					<Show when={props.place}>
						{(p) => (
							<>
								<HoursNote place={p()} />
								<AccessNote place={p()} />
								<PlaceDetailBody place={p()} />
							</>
						)}
					</Show>
				</div>
			</div>
		</div>
	);
}
