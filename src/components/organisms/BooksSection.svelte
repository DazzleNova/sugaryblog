<script lang="ts">
/**
 * Books page body: header + status filter chips + live search
 * + grid/list layout + pagination. Same interaction language as the anime page:
 * filter state and query are synced to the URL (?status= / ?q= / ?page=).
 */
import Chips from "@components/atoms/action/Chips.svelte";
import Card from "@components/atoms/display/Card.svelte";
import Icon from "@components/atoms/display/Icon.svelte";
import TextField from "@components/atoms/input/TextField.svelte";
import BookCard from "@components/molecules/BookCard.svelte";
import ListPagination from "@components/molecules/ListPagination.svelte";
import PageHeader from "@components/molecules/PageHeader.svelte";
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import { createListHistory } from "@utils/list-history";
import { flipFromRect } from "@utils/motion";
import { normalizePage, normalizePageSize } from "@utils/pagination";
import { onMount } from "svelte";
import type { BookItem, BookStatus } from "@/types/booksConfig";

export type BookLayoutMode = "grid" | "list";

let {
	items = [] as BookItem[],
	title = i18n(I18nKey.books),
	subtitle = i18n(I18nKey.booksBanner),
	pageSize = 12,
}: {
	items?: BookItem[];
	title?: string;
	subtitle?: string;
	pageSize?: number;
} = $props();

const BOOK_LAYOUT_KEY = "shirone:books-layout-mode";

const BOOK_STATUS_META: Record<BookStatus, { key: I18nKey; icon: string }> = {
	reading: {
		key: I18nKey.booksStatusReading,
		icon: "material-symbols:auto-stories-outline-rounded",
	},
	finished: {
		key: I18nKey.booksStatusFinished,
		icon: "material-symbols:check-circle-outline-rounded",
	},
	backlog: {
		key: I18nKey.booksStatusBacklog,
		icon: "material-symbols:bookmark-outline-rounded",
	},
	wishlist: {
		key: I18nKey.booksStatusWishlist,
		icon: "material-symbols:favorite-outline-rounded",
	},
};

let query = $state("");
let selectedStatus = $state("");
let page = $state(1);
let mounted = $state(false);
let toolsEl = $state<HTMLElement | null>(null);

let listMode = $state<BookLayoutMode>("grid");
let listEl = $state<HTMLElement | null>(null);

const LIST_MODE_CLASS: Record<BookLayoutMode, string> = {
	grid: "books-list--grid",
	list: "books-list--list",
};

/** Status chips: only statuses that appear in the data (single select, click again = all) */
const statusItems = $derived(
	Array.from(new Set(items.map((book) => book.status))).map((status) => ({
		value: status,
		label: i18n(BOOK_STATUS_META[status].key),
		leadingIcon: BOOK_STATUS_META[status].icon,
	})),
);

const filtered = $derived.by(() => {
	const normalizedQuery = query.trim().toLowerCase();
	return items.filter((book) => {
		if (selectedStatus && book.status !== selectedStatus) return false;
		if (!normalizedQuery) return true;
		return [
			book.title,
			book.author,
			book.year ?? "",
			book.description,
			...(book.tags ?? []),
		].some((val) => val.toLowerCase().includes(normalizedQuery));
	});
});

const size = $derived(normalizePageSize(pageSize));
const totalPages = $derived(Math.ceil(filtered.length / size));
const currentPage = $derived(normalizePage(page, totalPages));
const visibleItems = $derived(
	filtered.slice((currentPage - 1) * size, currentPage * size),
);

function countLabel(count: number) {
	return `${count} ${i18n(I18nKey.booksCounts)}`;
}

const listHistory = createListHistory({
	read: (params) => {
		query = params.get("q") || "";
		selectedStatus = params.get("status") || "";
		page = normalizePage(params.get("page"), totalPages);
	},
	write: (params) => {
		for (const key of ["q", "status", "page"]) params.delete(key);
		if (query.trim()) params.set("q", query.trim());
		if (selectedStatus) params.set("status", selectedStatus);
		if (currentPage > 1) params.set("page", String(currentPage));
	},
	element: () => toolsEl,
});

function setQuery(value: string) {
	query = value;
	page = 1;
	listHistory.replace();
}
function setFilter(value: string) {
	selectedStatus = value;
	page = 1;
	listHistory.replace();
}
function changePage(value: number) {
	const next = normalizePage(value, totalPages);
	if (next === currentPage) return;
	page = next;
	listHistory.push();
	listHistory.scroll();
}

function readStoredLayoutMode(): BookLayoutMode {
	try {
		const stored = localStorage.getItem(BOOK_LAYOUT_KEY);
		if (stored === "list" || stored === "grid") return stored;
	} catch {
		/* Ignore local storage access failure */
	}
	return "grid";
}

function switchLayoutMode(mode: BookLayoutMode) {
	if (mode === listMode) return;
	const cards = Array.from(
		listEl?.querySelectorAll<HTMLElement>(".book-card") ?? [],
	);
	const before = cards.map((card) => card.getBoundingClientRect());
	listMode = mode;
	try {
		localStorage.setItem(BOOK_LAYOUT_KEY, mode);
	} catch {
		/* Ignore local storage access failure */
	}
	requestAnimationFrame(() => {
		cards.forEach((card, index) => {
			flipFromRect(card, before[index], 400);
		});
	});
}

onMount(() => {
	mounted = true;
	listMode = readStoredLayoutMode();
	const disconnect = listHistory.connect();
	listHistory.replace();
	return disconnect;
});
</script>

<Card color="var(--card-bg)" radius="l" class="books-section px-8 py-6">
	<PageHeader
		icon="material-symbols:menu-book-outline-rounded"
		{title}
		{subtitle}
	/>

	{#if items.length > 0}
		<div class="books-section__tools" bind:this={toolsEl} tabindex="-1">
			<div class="books-section__search-row">
				<div class="books-section__search">
					<TextField
						type="search"
						bind:value={() => query, setQuery}
						placeholder={i18n(I18nKey.search)}
						label={i18n(I18nKey.search)}
						hideLabel
						variant="outlined"
						class="!rounded-(--shape-corner-l)"
					>
						<Icon slot="leading" icon="material-symbols:search-rounded" aria-hidden="true" />
					</TextField>
					{#if query}
						<button
							type="button"
							class="books-section__search-clear"
							aria-label={i18n(I18nKey.clear)}
							onclick={() => setQuery("")}
						>
							<Icon icon="material-symbols:close-rounded" aria-hidden="true" />
						</button>
					{/if}
				</div>

				<div class="books-section__layout-switch" role="group" aria-label={i18n(I18nKey.layoutMode)}>
					<button
						type="button"
						class="books-section__layout-btn"
						class:books-section__layout-btn--active={listMode === "grid"}
						aria-label={i18n(I18nKey.layoutGrid)}
						title={i18n(I18nKey.layoutGrid)}
						aria-pressed={listMode === "grid"}
						onclick={() => switchLayoutMode("grid")}
					>
						<Icon icon="material-symbols:grid-view-rounded" aria-hidden="true" />
					</button>
					<button
						type="button"
						class="books-section__layout-btn"
						class:books-section__layout-btn--active={listMode === "list"}
						aria-label={i18n(I18nKey.layoutList)}
						title={i18n(I18nKey.layoutList)}
						aria-pressed={listMode === "list"}
						onclick={() => switchLayoutMode("list")}
					>
						<Icon icon="material-symbols:view-list-rounded" aria-hidden="true" />
					</button>
				</div>
			</div>

			<div class="books-section__filter-row">
				{#if statusItems.length > 1}
					<div class="books-section__chips">
						<Chips
							items={statusItems}
							variant="filter"
							bind:value={() => selectedStatus, setFilter}
						/>
					</div>
				{/if}

				{#if filtered.length > 0}
					<p class="books-section__count" aria-live="polite">{countLabel(filtered.length)}</p>
				{/if}
			</div>
		</div>
	{/if}

	{#if visibleItems.length > 0}
		{#key JSON.stringify([query, selectedStatus, currentPage])}
			<div class="books-list {LIST_MODE_CLASS[listMode]}" bind:this={listEl}>
				{#each visibleItems as book, i (book.id)}
					<BookCard {book} delay={Math.min(i, 3) * 25} />
				{/each}
			</div>
		{/key}
		{#if !mounted && filtered.length > size}
			<noscript>
				<div class="books-list books-list--grid">
					{#each filtered.slice(size) as book (book.id)}
						<BookCard {book} />
					{/each}
				</div>
			</noscript>
		{/if}
	{:else}
		<div class="books-section__empty">
			<Icon icon="material-symbols:menu-book-outline-rounded" aria-hidden="true" />
			<span>{i18n(I18nKey.booksNoResults)}</span>
		</div>
	{/if}
	{#if totalPages > 1}
		<div class="books-section__pagination">
			<ListPagination {currentPage} {totalPages} onpagechange={changePage} />
		</div>
	{/if}
</Card>

<style lang="stylus">
@import "../../styles/breakpoints.styl"

.books-section
	display: block

	@media (max-width: bp-sm - 1px)
		padding: 1rem 0.75rem

		.books-list--grid, .books-list--list
			padding-top: 1rem
			gap: 0.625rem

	&__tools
		display: flex
		flex-direction: column
		gap: 0.875rem
		padding-bottom: 1.25rem
		border-bottom: 1px solid var(--outline-variant)

	&__search-row
		display: flex
		align-items: center
		gap: 0.625rem
		width: 100%

	&__search
		position: relative
		flex: 1
		min-width: 0
		max-width: 32rem

		:global(.m3-text-field)
			width: 100%

	&__search-clear
		position: absolute
		right: 0.5rem
		top: 50%
		transform: translateY(-50%)
		display: inline-flex
		flex-shrink: 0
		align-items: center
		justify-content: center
		width: 1.75rem
		height: 1.75rem
		padding: 0.25rem
		border: none
		background: none
		color: var(--on-surface-variant)
		cursor: pointer
		border-radius: var(--shape-corner-full)
		> :global(svg)
			width: 1.25rem
			height: 1.25rem
		&:hover
			background: unquote("color-mix(in oklab, var(--on-surface-variant) 8%, transparent)")

	&__filter-row
		display: flex
		flex-wrap: wrap
		align-items: center
		justify-content: space-between
		gap: 0.75rem
		width: 100%

	&__chips
		flex: 0 1 auto
		min-width: 0
		max-width: 100%

	&__count
		margin: 0
		margin-inline-start: auto
		color: var(--on-surface-variant)
		font: var(--m3e-type-body-small)
		white-space: nowrap

	&__layout-switch
		display: inline-flex
		flex-shrink: 0
		align-items: center
		padding: 0.125rem
		border-radius: var(--shape-corner-m)
		background: var(--surface-container-high)
		border: 1px solid var(--outline-variant)

	&__layout-btn
		display: inline-flex
		align-items: center
		justify-content: center
		width: 2.125rem
		height: 2.125rem
		border: none
		border-radius: var(--shape-corner-s)
		background: transparent
		color: var(--on-surface-variant)
		cursor: pointer
		transition:
			background-color var(--m3e-duration-short) var(--m3e-easing-standard),
			color var(--m3e-duration-short) var(--m3e-easing-standard)
		> :global(svg)
			width: 1.25rem
			height: 1.25rem

		&:hover
			color: var(--on-surface)
			background: unquote("color-mix(in oklab, var(--on-surface) 8%, transparent)")

		&--active
			background: var(--primary-container)
			color: var(--on-primary-container)
			&:hover
				background: var(--primary-container)
				color: var(--on-primary-container)

	&__pagination
		margin-top: var(--m3e-space-6)
		min-height: 3rem

	&__empty
		display: flex
		flex-direction: column
		align-items: center
		justify-content: center
		gap: 0.875rem
		min-height: 12rem
		padding-top: 1.5rem
		color: var(--on-surface-variant)
		font: var(--m3e-type-body-large)
		> :global(svg)
			width: 2.75rem
			height: 2.75rem
			color: var(--outline)

.books-list--grid
	display: grid
	grid-template-columns: repeat(2, 1fr)
	gap: 0.875rem
	padding-top: 1.25rem

	@media (min-width: 32rem)
		grid-template-columns: repeat(3, 1fr)
		gap: 0.875rem

	@media (min-width: bp-md)
		grid-template-columns: repeat(4, 1fr)
		gap: 1rem

.books-list--list
	display: grid
	grid-template-columns: 1fr
	gap: 1rem
	padding-top: 1.25rem

	@media (min-width: 88rem)
		grid-template-columns: repeat(2, 1fr)

	:global(.book-card)
		flex-direction: row

	:global(.book-card__cover)
		width: 8.5rem
		flex-shrink: 0

		@media (min-width: 48rem)
			width: 11rem

	:global(.book-card__body)
		flex: 1
		min-width: 0
		padding: 1.125rem 1.25rem
		justify-content: space-between

	:global(.book-card__desc)
		-webkit-line-clamp: 3
</style>
