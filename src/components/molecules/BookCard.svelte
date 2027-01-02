<script lang="ts">
/**
 * Book card: 2:3 portrait cover + status pill + rating, body with
 * title / short note / tags, and action buttons (review + external info).
 * The cover is not a link — the action row owns both links.
 */
import Icon from "@components/atoms/display/Icon.svelte";
import Skeleton from "@components/atoms/display/Skeleton.svelte";
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import { imageFeedback } from "@utils/image-feedback";
import { reveal } from "@utils/motion";
import { url } from "@utils/url-utils";
import type { BookItem, BookStatus } from "@/types/booksConfig";

let { book, delay = 0 }: { book: BookItem; delay?: number } = $props();

const BOOK_STATUS_META: Record<BookStatus, { key: I18nKey; color: string }> = {
	reading: { key: I18nKey.booksStatusReading, color: "var(--primary)" },
	finished: { key: I18nKey.booksStatusFinished, color: "var(--tertiary)" },
	backlog: { key: I18nKey.booksStatusBacklog, color: "var(--secondary)" },
	wishlist: { key: I18nKey.booksStatusWishlist, color: "var(--on-surface-variant)" },
};

const statusMeta = $derived(BOOK_STATUS_META[book.status]);
const tags = $derived(book.tags ?? []);
const metaLine = $derived([book.author, book.year].filter(Boolean).join(" · "));
</script>

<article
	class="book-card"
	data-status={book.status}
	style={`--book-status-color: ${statusMeta.color};`}
	use:reveal={{ delay }}
>
	<div class="book-card__cover">
		{#if book.cover}
			<img
				class="book-card__cover-img"
				src={url(book.cover)}
				alt={book.title}
				loading="lazy"
				referrerpolicy="no-referrer"
				use:imageFeedback={book.cover}
			/>
			<span class="book-card__loading" aria-hidden="true">
				<Skeleton width="100%" height="100%" radius="0" />
			</span>
		{/if}
		<span class="book-card__placeholder" aria-hidden="true">
			<Icon icon="material-symbols:menu-book-outline-rounded" />
		</span>
		<span class="book-card__scrim" aria-hidden="true"></span>
		{#if book.rating !== undefined}
			<span class="book-card__rating">
				<Icon icon="material-symbols:star-rounded" aria-hidden="true" />
				<span>{book.rating}</span>
			</span>
		{/if}
	</div>

	<div class="book-card__body">
		<div class="book-card__header-row">
			<span class="book-card__status">
				<span class="book-card__status-dot" aria-hidden="true"></span>
				{i18n(statusMeta.key)}
			</span>
		</div>

		<span class="book-card__title" title={book.title}>{book.title}</span>

		{#if book.description}
			<p class="book-card__desc">{book.description}</p>
		{/if}

		{#if tags.length > 0}
			<div class="book-card__tags">
				{#each tags as tag (tag)}
					<span class="book-card__tag">#{tag}</span>
				{/each}
			</div>
		{/if}

		{#if metaLine}
			<p class="book-card__meta">{metaLine}</p>
		{/if}

		{#if book.reviewUrl || book.link}
			<div class="book-card__actions">
				{#if book.reviewUrl}
					<a class="book-card__action" href={book.reviewUrl}>
						{i18n(I18nKey.booksReview)}
					</a>
				{/if}
				{#if book.link}
					<a
						class="book-card__action"
						href={book.link}
						target="_blank"
						rel="noopener noreferrer"
					>
						{i18n(I18nKey.booksViewDetails)}
					</a>
				{/if}
			</div>
		{/if}
	</div>
</article>

<style lang="stylus">
.book-card
	position: relative
	display: flex
	flex-direction: column
	box-sizing: border-box
	overflow: hidden
	border-radius: var(--shape-corner-l)
	background: var(--card-bg)
	border: 1px solid var(--outline-variant)
	transition:
		border-color var(--m3e-duration-medium) var(--m3e-easing-emphasized-decelerate),
		box-shadow var(--m3e-duration-medium) var(--m3e-easing-emphasized-decelerate),
		transform var(--m3e-duration-medium) var(--m3e-easing-emphasized-decelerate)
	&:hover
		border-color: var(--outline)
		box-shadow: var(--m3e-elevation-2)
		transform: translateY(-2px)

	/* 2:3 海报封面：渐变占位同时充当图片加载背景 */
	&__cover
		position: relative
		display: block
		aspect-ratio: 2 / 3
		overflow: hidden
		background: linear-gradient(160deg,
			unquote("color-mix(in oklab, var(--primary) 16%, var(--surface-container-low))"),
			var(--surface-container-high))

	&__cover-img
		display: block
		width: 100%
		height: 100%
		object-fit: cover
		transition: transform var(--m3e-duration-long) var(--m3e-easing-emphasized-decelerate), opacity var(--m3e-duration-short) var(--m3e-easing-standard)
		&:global([data-image-state="pending"]), &:global([data-image-state="error"])
			opacity: 0
		.book-card:hover &
			transform: scale(1.05)

	/* 封面上下渐变暗影（确保评分徽标可读性） */
	&__scrim
		position: absolute
		inset: 0
		pointer-events: none
		background: linear-gradient(180deg, rgba(0, 0, 0, 0.45) 0%, transparent 40%, rgba(0, 0, 0, 0.25) 100%)
		opacity: 0.6
		transition: opacity var(--m3e-duration-medium) var(--m3e-easing-standard)
		.book-card:hover &
			opacity: 0.8

	/* 无封面时的占位图标 */
	&__placeholder
		position: absolute
		inset: 0
		display: flex
		align-items: center
		justify-content: center
		color: unquote("color-mix(in oklab, var(--on-surface-variant) 40%, transparent)")
		> :global(svg)
			width: 2.5rem
			height: 2.5rem

	&__cover:has(:global(img:not([data-image-state="error"]))) .book-card__placeholder
		display: none

	&__loading
		display: none
		position: absolute
		inset: 0
		pointer-events: none

	&__cover:has(:global(img[data-image-state="pending"])) .book-card__loading
		display: block

	/* 评分 pill：毛玻璃 + star + 数字 */
	&__rating
		position: absolute
		top: 0.5rem
		right: 0.5rem
		z-index: 2
		display: inline-flex
		align-items: center
		gap: 0.1875rem
		padding: 0.1875rem 0.5rem
		border-radius: var(--shape-corner-full)
		background: unquote("color-mix(in srgb, #000 60%, transparent)")
		backdrop-filter: blur(0.375rem)
		-webkit-backdrop-filter: blur(0.375rem)
		color: #fff
		font: var(--m3e-type-label-small)
		font-weight: 700
		font-variant-numeric: tabular-nums
		border: 1px solid rgba(255, 255, 255, 0.15)
		> :global(svg)
			width: 0.875rem
			height: 0.875rem
			color: #facc15

	&__body
		display: flex
		flex-direction: column
		flex: 1
		min-width: 0
		gap: var(--m3e-space-1)
		padding: var(--m3e-space-3) var(--m3e-space-4) var(--m3e-space-4)

	&__header-row
		display: flex
		align-items: center
		justify-content: space-between
		gap: 0.5rem

	/* 状态 tonal pill：语义色来自 inline --book-status-color */
	&__status
		display: inline-flex
		align-items: center
		align-self: flex-start
		gap: 0.3125rem
		padding: 0.125rem 0.5rem
		border-radius: var(--shape-corner-full)
		background: unquote("color-mix(in oklab, var(--book-status-color) 12%, transparent)")
		color: var(--book-status-color)
		font: var(--m3e-type-label-small)
		font-weight: 600

	&__status-dot
		width: 0.375rem
		height: 0.375rem
		border-radius: var(--shape-corner-full)
		background: currentColor

	&__title
		margin: 0
		color: var(--on-surface)
		font: var(--m3e-type-title-small)
		font-weight: 600
		line-height: 1.3
		display: -webkit-box
		-webkit-line-clamp: 2
		-webkit-box-orient: vertical
		overflow: hidden
		.book-card:hover &
			color: var(--primary)

	&__desc
		margin: 0
		color: var(--on-surface-variant)
		font: var(--m3e-type-body-small)
		line-height: 1.4
		display: -webkit-box
		-webkit-line-clamp: 2
		-webkit-box-orient: vertical
		overflow: hidden

	&__tags
		display: flex
		flex-wrap: wrap
		gap: 0.25rem 0.375rem

	&__tag
		color: var(--on-surface-variant)
		font: var(--m3e-type-label-small)
		transition: color var(--m3e-duration-short) var(--m3e-easing-standard)
		&:hover
			color: var(--primary)

	/* 作者 · 年份：沉底，让无 tags 的卡片底部对齐 */
	&__meta
		margin: auto 0 0
		color: var(--on-surface-variant)
		font: var(--m3e-type-body-small)
		white-space: nowrap
		overflow: hidden
		text-overflow: ellipsis

	&__actions
		display: flex
		flex-wrap: wrap
		align-items: center
		justify-content: flex-end
		gap: 0.5rem
		padding-top: 0.25rem

	&__action
		display: inline-flex
		align-items: center
		gap: 0.3125rem
		padding: 0.3125rem 0.75rem
		min-height: 2.25rem
		border-radius: var(--shape-corner-m)
		background: unquote("color-mix(in oklab, var(--primary) 8%, transparent)")
		color: var(--primary)
		font: var(--m3e-type-label-medium)
		font-weight: 600
		text-decoration: none
		border: 1px solid unquote("color-mix(in oklab, var(--primary) 16%, transparent)")
		transition:
			background-color var(--m3e-duration-short) var(--m3e-easing-standard),
			box-shadow var(--m3e-duration-short) var(--m3e-easing-standard),
			transform var(--m3e-duration-short) var(--m3e-easing-standard)

		&:hover
			background: unquote("color-mix(in oklab, var(--primary) 16%, transparent)")
			box-shadow: var(--m3e-elevation-1)
			transform: translateY(-1px)

:global(html.motion-reduced) .book-card,
:global(html.motion-reduced) .book-card__cover-img
	transition: none
	transform: none

@media (prefers-reduced-motion: reduce)
	.book-card,
	.book-card__cover-img
		transition: none
		transform: none
</style>
