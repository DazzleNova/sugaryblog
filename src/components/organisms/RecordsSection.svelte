<script lang="ts">
/**
 * Records (music albums) page body: header + genre filter chips + live search
 * + square card grid. Filter state is synced to the URL (?category= / ?q=),
 * so a filtered view survives refresh, sharing and back/forward.
 */
import Chips from "@components/atoms/action/Chips.svelte";
import Card from "@components/atoms/display/Card.svelte";
import Icon from "@components/atoms/display/Icon.svelte";
import TextField from "@components/atoms/input/TextField.svelte";
import RecordCard from "@components/molecules/RecordCard.svelte";
import PageHeader from "@components/molecules/PageHeader.svelte";
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import { onMount } from "svelte";
import type { RecordCategory, RecordItem } from "@/types/recordsConfig";

let {
	categories = [] as RecordCategory[],
	items = [] as RecordItem[],
	title = i18n(I18nKey.records),
	subtitle = i18n(I18nKey.recordsBanner),
}: {
	categories?: RecordCategory[];
	items?: RecordItem[];
	title?: string;
	subtitle?: string;
} = $props();

let query = $state("");
let selectedCategory = $state("");
let ready = $state(false);

/** Chip list: only categories that actually have entries (array order = chip order) */
const categoryChipItems = $derived(
	categories
		.filter((category) => items.some((item) => item.category === category.key))
		.map((category) => ({
			value: category.key,
			label: category.label,
			leadingIcon: category.icon,
		})),
);

const filteredItems = $derived.by(() => {
	const normalizedQuery = query.trim().toLowerCase();
	return items.filter((record) => {
		if (selectedCategory && record.category !== selectedCategory) return false;
		if (!normalizedQuery) return true;
		return [
			record.title,
			record.artist,
			record.year ?? "",
			record.description,
			...(record.tags ?? []),
		].some((val) => val.toLowerCase().includes(normalizedQuery));
	});
});

function countLabel(count: number) {
	return `${count} ${i18n(I18nKey.recordsCounts)}`;
}

onMount(() => {
	const params = new URLSearchParams(window.location.search);
	selectedCategory = params.get("category") || "";
	query = params.get("q") || "";
	ready = true;
});

/** Write filter state back to the URL (?category= / ?q=) */
$effect(() => {
	if (!ready) return;
	const c = selectedCategory;
	const q = query;
	const params = new URLSearchParams(window.location.search);
	params.delete("category");
	params.delete("q");
	if (c) params.set("category", c);
	if (q.trim()) params.set("q", q.trim());
	const qs = params.toString();
	history.replaceState(
		history.state,
		"",
		qs ? `?${qs}` : window.location.pathname,
	);
});
</script>

<Card color="var(--card-bg)" radius="l" class="records-section px-8 py-6">
	<PageHeader
		icon="material-symbols:album-outline-rounded"
		{title}
		{subtitle}
	/>

	{#if items.length > 0}
		<div class="records-section__tools">
			<div class="records-section__search-row">
				<div class="records-section__search">
					<TextField
						type="search"
						bind:value={query}
						placeholder={i18n(I18nKey.recordsSearchPlaceholder)}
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
							class="records-section__search-clear"
							aria-label={i18n(I18nKey.clear)}
							onclick={() => (query = "")}
						>
							<Icon icon="material-symbols:close-rounded" aria-hidden="true" />
						</button>
					{/if}
				</div>
			</div>

			<div class="records-section__filter-row">
				{#if categoryChipItems.length > 0}
					<div class="records-section__chips">
						<Chips
							items={categoryChipItems}
							variant="filter"
							bind:value={selectedCategory}
						/>
					</div>
				{/if}

				{#if filteredItems.length > 0}
					<p class="records-section__count" aria-live="polite">
						{countLabel(filteredItems.length)}
					</p>
				{/if}
			</div>
		</div>
	{/if}

	{#if filteredItems.length > 0}
		<div class="records-section__grid">
			{#each filteredItems as record, index (record.id)}
				<RecordCard {record} delay={Math.min(index, 7) * 45} />
			{/each}
		</div>
	{:else}
		<div class="records-section__empty">
			{#if items.length === 0}
				<Icon icon="material-symbols:album-outline-rounded" aria-hidden="true" />
				<span>{i18n(I18nKey.recordsNoResults)}</span>
			{:else}
				<Icon icon="material-symbols:search-off-outline-rounded" aria-hidden="true" />
				<span>{i18n(I18nKey.recordsNoResults)}</span>
			{/if}
		</div>
	{/if}
</Card>

<style lang="stylus">
@import "../../styles/breakpoints.styl"

.records-section
	display: block

	@media (max-width: bp-sm - 1px)
		padding: 1rem 0.75rem

		.records-section__grid
			gap: 0.75rem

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

	/* Square covers: 2 columns on phones, 3 on tablet, 4 on desktop */
	&__grid
		display: grid
		grid-template-columns: repeat(2, 1fr)
		gap: 0.875rem
		padding-top: 1.25rem

		@media (min-width: 32rem)
			grid-template-columns: repeat(3, 1fr)

		@media (min-width: bp-md)
			grid-template-columns: repeat(4, 1fr)
			gap: 1rem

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
</style>
