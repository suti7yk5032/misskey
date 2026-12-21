<!--
SPDX-FileCopyrightText: syuilo and misskey-project
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
<MkModalWindow
	ref="dialog"
	:width="520"
	:height="props.kind === 'image' ? 324 : 452"
	:withOkButton="true"
	@ok="save()"
	@close="dialog?.close()"
	@closed="emit('closed')"
>
	<template #header><i class="ti ti-sliders"></i> {{ i18n.ts._compressionEditor.title }}</template>

	<div class="_spacer" style="--MI_SPACER-min: 20px; --MI_SPACER-max: 28px;">
		<div class="_gaps_m">
			<div :class="$style.sourceInfo">
				<template v-if="sourceState === 'loading'">
					<i class="ti ti-loader-2"></i>
					<span>{{ i18n.ts._compressionEditor.sourceLoading }}</span>
				</template>
				<template v-else-if="sourceState === 'failed'">
					<i class="ti ti-alert-triangle"></i>
					<span>{{ i18n.ts._compressionEditor.sourceUnavailable }}</span>
				</template>
				<template v-else-if="source != null">
					<i class="ti ti-info-circle"></i>
					<span>{{ i18n.tsx._compressionEditor.sourceSize({ width: source.width, height: source.height }) }}</span>
					<span v-if="sourceFrameRate != null">/ {{ sourceFrameRateText }}</span>
				</template>
			</div>

			<template v-if="props.kind === 'image'">
				<MkRange
					v-model="imageSettings.scale"
					:min="10"
					:max="100"
					:step="1"
					:continuousUpdate="true"
					:textConverter="percentText"
				>
					<template #label>
						<div :class="$style.labelRow">
							<span>{{ i18n.ts._compressionEditor.resolution }}</span>
							<span :class="$style.value">{{ imageSettings.scale }}%</span>
						</div>
					</template>
					<template #caption>{{ outputSizeCaption }}</template>
				</MkRange>

				<MkRange
					v-model="imageSettings.quality"
					:min="10"
					:max="100"
					:step="1"
					:continuousUpdate="true"
					:textConverter="percentText"
				>
					<template #label>
						<div :class="$style.labelRow">
							<span>{{ i18n.ts._compressionEditor.quality }}</span>
							<span :class="$style.value">{{ imageSettings.quality }}%</span>
						</div>
					</template>
				</MkRange>
			</template>

			<template v-else>
				<MkSelect v-model="videoSettings.resolution" :items="resolutionItems">
					<template #label>{{ i18n.ts._compressionEditor.resolution }}</template>
					<template #caption>{{ outputSizeCaption }}</template>
				</MkSelect>

				<MkRange
					v-model="frameRateIndex"
					:min="0"
					:max="VIDEO_FRAME_RATES.length - 1"
					:step="1"
					:showTicks="true"
					:continuousUpdate="true"
					:textConverter="frameRateText"
				>
					<template #label>
						<div :class="$style.labelRow">
							<span>{{ i18n.ts._compressionEditor.frameRate }}</span>
							<span :class="$style.value">{{ videoSettings.frameRate }}fps</span>
						</div>
					</template>
					<template #caption>
						<div :class="$style.scale">
							<span
								v-for="(fps, i) in VIDEO_FRAME_RATES"
								:key="fps"
								:class="[$style.scaleLabel, { [$style.scaleActive]: i === frameRateIndex }]"
								:style="{ left: getScaleLabelPosition(i, VIDEO_FRAME_RATES.length) }"
							>{{ fps }}</span>
						</div>
					</template>
				</MkRange>

				<MkRange
					v-model="qualityIndex"
					:min="0"
					:max="VIDEO_QUALITY_LEVELS.length - 1"
					:step="1"
					:showTicks="true"
					:continuousUpdate="true"
					:textConverter="qualityText"
				>
					<template #label>
						<div :class="$style.labelRow">
							<span>{{ i18n.ts._compressionEditor.bitrate }}</span>
							<span :class="$style.value">{{ getVideoQualityLabel(videoSettings.quality) }}</span>
						</div>
					</template>
					<template #caption>
						<div :class="$style.scale">
							<span
								v-for="(level, i) in VIDEO_QUALITY_LEVELS"
								:key="level"
								:class="[$style.scaleLabel, { [$style.scaleActive]: i === qualityIndex }]"
								:style="{ left: getScaleLabelPosition(i, VIDEO_QUALITY_LEVELS.length) }"
							>{{ getVideoQualityLabel(level) }}</span>
						</div>
					</template>
				</MkRange>
			</template>
		</div>
	</div>
</MkModalWindow>
</template>

<script lang="ts" setup>
import { computed, onMounted, reactive, ref, useTemplateRef } from 'vue';
import type { CompressionSettings, ImageCompressionSettings, VideoCompressionSettings, VideoResolution } from '@/scripts/compression-settings/index.js';
import { DEFAULT_IMAGE_COMPRESSION_SETTINGS, DEFAULT_VIDEO_COMPRESSION_SETTINGS, VIDEO_FRAME_RATES, VIDEO_QUALITY_LEVELS, getImageCompressionConfig, getVideoOutputSize } from '@/scripts/compression-settings/index.js';
import { getVideoQualityLabel, getVideoResolutionLabel } from '@/scripts/compression-settings/labels.js';
import { i18n } from '@/i18n.js';
import MkModalWindow from '@/components/MkModalWindow.vue';
import MkRange from '@/components/MkRange.vue';
import MkSelect from '@/components/MkSelect.vue';

const props = defineProps<{
	kind: 'image' | 'video';
	file: File;
	image?: ImageCompressionSettings | null;
	video?: VideoCompressionSettings | null;
}>();

const emit = defineEmits<{
	(ev: 'ok', settings: CompressionSettings): void;
	(ev: 'closed'): void;
}>();

const dialog = useTemplateRef('dialog');

const imageSettings = reactive<ImageCompressionSettings>({
	...DEFAULT_IMAGE_COMPRESSION_SETTINGS,
	...props.image,
});

const videoSettings = reactive<VideoCompressionSettings>({
	...DEFAULT_VIDEO_COMPRESSION_SETTINGS,
	...props.video,
});

const frameRateIndex = computed({
	get: () => Math.max(0, VIDEO_FRAME_RATES.indexOf(videoSettings.frameRate)),
	set: (index: number) => {
		videoSettings.frameRate = VIDEO_FRAME_RATES[Math.min(VIDEO_FRAME_RATES.length - 1, Math.max(0, index))];
	},
});

const qualityIndex = computed({
	get: () => Math.max(0, VIDEO_QUALITY_LEVELS.indexOf(videoSettings.quality)),
	set: (index: number) => {
		videoSettings.quality = VIDEO_QUALITY_LEVELS[Math.min(VIDEO_QUALITY_LEVELS.length - 1, Math.max(0, index))];
	},
});

const resolutionItems = computed(() => (['original', 'fhd', 'hd', 'sd'] as VideoResolution[]).map(value => ({
	label: getVideoResolutionLabel(value),
	value,
})));

const percentText = (v: number) => `${v}%`;
const frameRateText = (v: number) => `${VIDEO_FRAME_RATES[Math.min(VIDEO_FRAME_RATES.length - 1, Math.max(0, v))]}fps`;
const qualityText = (v: number) => getVideoQualityLabel(VIDEO_QUALITY_LEVELS[Math.min(VIDEO_QUALITY_LEVELS.length - 1, Math.max(0, v))]);

/**
 * MkRange のつまみ中心と目盛りラベルを一致させるための位置計算。
 * MkRange は body の左右 padding 4px + つまみ幅 32px の半分 16px だけトラックを内側に寄せるため、
 * ラベルの中心は 20px から (幅 - 40px) の範囲を等分した位置になる。
 */
function getScaleLabelPosition(index: number, count: number): string {
	if (count <= 1) return '50%';
	const ratio = index / (count - 1);
	return `calc(20px + (100% - 40px) * ${ratio})`;
}

const sourceState = ref<'loading' | 'loaded' | 'failed'>('loading');
const source = ref<{ width: number; height: number; } | null>(null);
const sourceFrameRate = ref<number | null>(null);

const sourceFrameRateText = computed(() => {
	if (sourceFrameRate.value == null) return '';
	const rounded = Math.round(sourceFrameRate.value * 100) / 100;
	return `${rounded}fps`;
});

const outputSizeCaption = computed(() => {
	if (source.value == null) return props.kind === 'image' ? null : i18n.ts._compressionEditor.resolution_caption;

	if (props.kind === 'image') {
		const { maxWidth, maxHeight } = getImageCompressionConfig(imageSettings, source.value.width, source.value.height);
		return i18n.tsx._compressionEditor.outputSize({ width: maxWidth, height: maxHeight });
	}

	const { width, height } = getVideoOutputSize(videoSettings, source.value.width, source.value.height);
	return i18n.tsx._compressionEditor.outputSize({ width, height });
});

onMounted(async () => {
	try {
		if (props.kind === 'image') {
			const bitmap = await window.createImageBitmap(props.file);
			source.value = { width: bitmap.width, height: bitmap.height };
			bitmap.close();
		} else {
			const mediabunny = await import('mediabunny');
			const input = new mediabunny.Input({
				source: new mediabunny.BlobSource(props.file),
				formats: mediabunny.ALL_FORMATS,
			});
			const track = await input.getPrimaryVideoTrack();
			if (track == null) throw new Error('No video track found');

			const width = await track.getDisplayWidth();
			const height = await track.getDisplayHeight();
			source.value = { width, height };

			try {
				const stats = await track.computePacketStats(100);
				if (Number.isFinite(stats.averagePacketRate) && stats.averagePacketRate > 0) {
					sourceFrameRate.value = stats.averagePacketRate;
				}
			} catch (err) {
				// フレームレートは参考情報なので、取れなくても致命的ではない
				console.warn('Failed to compute packet stats', err);
			}
		}
		sourceState.value = 'loaded';
	} catch (err) {
		console.warn('Failed to load source information', err);
		sourceState.value = 'failed';
	}
});

function save() {
	if (props.kind === 'image') {
		emit('ok', { kind: 'image', settings: { ...imageSettings } });
	} else {
		emit('ok', { kind: 'video', settings: { ...videoSettings } });
	}
	dialog.value?.close();
}
</script>

<style module lang="scss">
.sourceInfo {
	display: flex;
	align-items: center;
	gap: 4px;
	min-height: 1.5em;
	color: var(--MI_THEME-fgTransparentWeak);
	font-size: 0.9em;
}

.value {
	font-variant-numeric: tabular-nums;
	color: var(--MI_THEME-fgTransparentWeak);
}

.scale {
	position: relative;
	height: 1.4em;
	font-variant-numeric: tabular-nums;
}

.scaleLabel {
	position: absolute;
	top: 0;
	transform: translateX(-50%);
	white-space: nowrap;
}

.scaleActive {
	color: var(--MI_THEME-accent);
	font-weight: bold;
}

.labelRow {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	gap: 8px;
}
</style>
