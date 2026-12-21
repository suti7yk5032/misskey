/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { i18n } from '@/i18n.js';
import type { ImageCompressionSettings, VideoCompressionSettings, VideoQualityLevel, VideoResolution } from '@/scripts/compression-settings/index.js';
import { VIDEO_QUALITY_LEVELS, VIDEO_RESOLUTION_WIDTHS } from '@/scripts/compression-settings/index.js';

const QUALITY_KEYS = ['veryLow', 'low', 'medium', 'high', 'veryHigh'] as const;

export function getVideoResolutionLabel(resolution: VideoResolution): string {
	const width = VIDEO_RESOLUTION_WIDTHS[resolution];
	const name = i18n.ts._compressionEditor._resolutionPreset[resolution];
	return width == null ? name : `${name} (${width}px)`;
}

export function getVideoQualityLabel(quality: VideoQualityLevel): string {
	const index = Math.max(0, VIDEO_QUALITY_LEVELS.indexOf(quality));
	return i18n.ts._compressionEditor._qualityPreset[QUALITY_KEYS[index]];
}

export function getImageCompressionSummary(settings: ImageCompressionSettings): string {
	return i18n.tsx._compressionEditor.imageSummary({ resolution: settings.scale, quality: settings.quality });
}

export function getVideoCompressionSummary(settings: VideoCompressionSettings): string {
	return i18n.tsx._compressionEditor.videoSummary({
		resolution: i18n.ts._compressionEditor._resolutionPreset[settings.resolution],
		frameRate: settings.frameRate,
		quality: getVideoQualityLabel(settings.quality),
	});
}
