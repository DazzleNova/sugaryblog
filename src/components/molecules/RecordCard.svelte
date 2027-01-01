<script lang="ts">
/**
 * Album card: square cover as the main visual, with the title and artist
 * overlaid at the bottom of the artwork. Body carries rating, media-type
 * badge (digital / CD), tags, short note, and the action buttons.
 */
import Icon from "@components/atoms/display/Icon.svelte";
import Skeleton from "@components/atoms/display/Skeleton.svelte";
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import { imageFeedback } from "@utils/image-feedback";
import { reveal } from "@utils/motion";
import { url } from "@utils/url-utils";
import type { RecordItem } from "@/types/recordsConfig";

let { record, delay = 0 }: { record: RecordItem; delay?: number } = $props();

const tags = $derived(record.tags ?? []);
const metaLine = $derived([record.artist, record.year].filter(Boolean).join(" · "));
</script>

<article
	class="record-card"
	data-media={record.mediaType}
	use:reveal={{ delay }}
>
	<div class="record-card__banner">
		{#if record.cover}
			<img
				class="record-card__cover"
				src={url(record.cover)}
				alt={`${record.title} — ${record.artist}`}
				loading="lazy"
				referrerpolicy="no-referrer"
				use:imageFeedback={record.cover}
			/>
			<span class="record-card__loading" aria-hidden="true">
				<Skeleton width="100%" height="100%" radius="0" />
			</span>
		{:else}
			<span class="record-card__banner-icon" aria-hidden="true">
				<Icon icon={record.icon ?? "material-symbols:album-outline-rounded"} />
			</span>
		{/if}

		<span class="record-card__scrim" aria-hidden="true"></span>

		{#if record.featured}
			<span class="record-card__featured">
				<Icon icon="material-symbols:star-rounded" aria-hidden="true" />
				{i18n(I18nKey.recordsFeatured)}
			</span>
		{/if}

		<div class="record-card__banner-text">
			<span class="record-card__title" title={record.title}>{record.title}</span>
			<span class="record-card__artist">{record.artist}</span>
		</div>
	</div>

	<div class="record-card__body">
		<div class="record-card__meta-row">
			{#if record.rating !== undefined}
				<span class="record-card__rating">
					<Icon icon="material-symbols:star-rounded" aria-hidden="true" />
					<span>{record.rating}</span>
				</span>
			{/if}

			<span class="record-card__media">
				{record.mediaType === "cd"
					? i18n(I18nKey.recordsMediaCd)
					: i18n(I18nKey.recordsMediaDigital)}
			</span>

			{#if record.year}
				<span class="record-card__year">{record.year}</span>
			{/if}
		</div>

		{#if tags.length > 0}
			<div class="record-card__tags">
				{#each tags as tag (tag)}
					<span class="record-card__tag">#{tag}</span>
				{/each}
			</div>
		{/if}

		{#if record.description}
			<p class="record-card__desc">{record.description}</p>
		{/if}

		{#if record.reviewUrl || record.link}
			<div class="record-card__actions">
				{#if record.reviewUrl}
					<a class="record-card__action" href={record.reviewUrl}>
						{i18n(I18nKey.recordsReview)}
					</a>
				{/if}
				{#if record.link}
					<a
						class="record-card__action"
						href={record.link}
						target="_blank"
						rel="noopener noreferrer"
					>
						{i18n(I18nKey.recordsViewDetails)}
					</a>
				{/if}
			</div>
		{/if}
	</div>
</article>

<style lang="stylus">
.record-card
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

	/* ── 方形封面主视觉 ── */
	&__banner
		position: relative
		display: flex
		align-items: center
		justify-content: center
		width: 100%
		aspect-ratio: 1 / 1
		flex-shrink: 0
		overflow: hidden
		background: linear-gradient(150deg,
			unquote("color-mix(in oklab, var(--tertiary) 14%, var(--surface-container-low))"),
			var(--surface-container-high))

	&__cover
		position: absolute
		inset: 0
		display: block
		width: 100%
		height: 100%
		object-fit: cover
		transition:
			transform var(--m3e-duration-long) var(--m3e-easing-emphasized-decelerate),
			opacity var(--m3e-duration-short) var(--m3e-easing-standard)
		&:global([data-image-state="pending"]), &:global([data-image-state="error"])
			opacity: 0
		.record-card:hover &
			transform: scale(1.04)

	&__loading
		display: none
		position: absolute
		inset: 0
		pointer-events: none

	&__banner:has(:global(img[data-image-state="pending"])) .record-card__loading
		display: block

	/* 无封面回退：居中大图标 */
	&__banner-icon
		position: relative
		z-index: 1
		display: flex
		align-items: center
		justify-content: center
		width: 4rem
		height: 4rem
		border-radius: var(--shape-corner-l)
		background: unquote("color-mix(in oklab, var(--tertiary) 12%, var(--surface-container-highest))")
		border: 1px solid var(--outline-variant)
		color: var(--tertiary)
		transition:
			transform var(--m3e-duration-medium) var(--m3e-easing-emphasized-decelerate),
			box-shadow var(--m3e-duration-medium) var(--m3e-easing-emphasized-decelerate)
		> :global(svg)
			width: 2rem
			height: 2rem
		.record-card:hover &
			transform: translateY(-0.125rem)
			box-shadow: var(--m3e-elevation-1)

	/* 封面压印渐变（图像叠层可读性例外：允许固定黑色） */
	&__scrim
		position: absolute
		inset: 0
		z-index: 1
		pointer-events: none
		background: linear-gradient(to top,
			rgba(0, 0, 0, 0.85) 0%,
			rgba(0, 0, 0, 0.45) 45%,
			rgba(0, 0, 0, 0) 72%)

	&__banner:has(.record-card__banner-icon) .record-card__scrim
		background: linear-gradient(to top,
			unquote("color-mix(in oklab, var(--surface-container-high) 92%, transparent)") 0%,
			unquote("color-mix(in oklab, var(--surface-container-high) 40%, transparent)") 45%,
			transparent 75%)

	&__featured
		position: absolute
		top: 0.625rem
		left: 0.625rem
		z-index: 3
		display: inline-flex
		align-items: center
		gap: 0.25rem
		padding: 0.1875rem 0.5625rem
		border-radius: var(--shape-corner-full)
		background: var(--tertiary-container)
		color: var(--on-tertiary-container)
		font: var(--m3e-type-label-small)
		font-weight: 700
		box-shadow: var(--m3e-elevation-1)
		> :global(svg)
			width: 0.875rem
			height: 0.875rem
			color: var(--tertiary)

	/* 标题 + 艺人压印在封面底部 */
	&__banner-text
		position: absolute
		bottom: 0
		left: 0
		right: 0
		z-index: 2
		display: flex
		flex-direction: column
		gap: 0.125rem
		padding: 0.75rem var(--m3e-space-4)

	&__title
		margin: 0
		min-width: 0
		color: #fff
		font: var(--m3e-type-title-medium)
		font-weight: 700
		line-height: 1.3
		overflow-wrap: anywhere
		display: -webkit-box
		-webkit-line-clamp: 2
		-webkit-box-orient: vertical
		overflow: hidden
		text-shadow: 0 1px 3px rgba(0, 0, 0, 0.55)

	&__artist
		color: rgba(255, 255, 255, 0.85)
		font: var(--m3e-type-label-medium)
		text-shadow: 0 1px 3px rgba(0, 0, 0, 0.55)
		white-space: nowrap
		overflow: hidden
		text-overflow: ellipsis

	/* 无封面模式：文字回到表面语义色 */
	&__banner:has(.record-card__banner-icon) &__title
		color: var(--on-surface)
		text-shadow: none

	&__banner:has(.record-card__banner-icon) &__artist
		color: var(--on-surface-variant)
		text-shadow: none

	/* ── 正文 ── */
	&__body
		display: flex
		flex-direction: column
		flex: 1
		min-width: 0
		gap: 0.5rem
		padding: var(--m3e-space-3) var(--m3e-space-4) var(--m3e-space-4)

	&__meta-row
		display: flex
		align-items: center
		flex-wrap: wrap
		gap: 0.5rem

	&__rating
		display: inline-flex
		align-items: center
		gap: 0.1875rem
		color: var(--on-surface)
		font: var(--m3e-type-label-medium)
		font-weight: 600
		font-variant-numeric: tabular-nums
		> :global(svg)
			width: 1rem
			height: 1rem
			color: var(--tertiary)

	&__media
		display: inline-flex
		align-items: center
		padding: 0.125rem 0.5rem
		border-radius: var(--shape-corner-full)
		background: unquote("color-mix(in oklab, var(--primary) 12%, transparent)")
		color: var(--primary)
		font: var(--m3e-type-label-small)
		font-weight: 600

	&__year
		margin-inline-start: auto
		color: var(--on-surface-variant)
		font: var(--m3e-type-label-small)
		font-variant-numeric: tabular-nums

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

	&__desc
		margin: 0
		color: var(--on-surface-variant)
		font: var(--m3e-type-body-small)
		line-height: 1.4
		display: -webkit-box
		-webkit-line-clamp: 2
		-webkit-box-orient: vertical
		overflow: hidden

	&__actions
		display: flex
		flex-wrap: wrap
		align-items: center
		justify-content: flex-end
		gap: 0.5rem
		margin-top: auto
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

:global(html.motion-reduced) .record-card,
:global(html.motion-reduced) .record-card__cover,
:global(html.motion-reduced) .record-card__banner-icon
	transition: none
	transform: none

@media (prefers-reduced-motion: reduce)
	.record-card,
	.record-card__cover,
	.record-card__banner-icon
		transition: none
		transform: none
</style>
