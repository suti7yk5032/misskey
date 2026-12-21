/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

/**
 * 画像・動画の圧縮設定をユーザーが任意に指定するための型と純粋関数。
 * UI (MkCompressionSettingsDialog) と実際の圧縮処理 (use-uploader) の両方から参照する。
 */

export type ImageCompressionSettings = {
	/** 出力解像度の元画像に対する比率 (%、10〜100) */
	scale: number;
	/** エンコード品質 (%、10〜100) */
	quality: number;
};

export const VIDEO_RESOLUTIONS = ['original', 'fhd', 'hd', 'sd'] as const;
export type VideoResolution = typeof VIDEO_RESOLUTIONS[number];

/** 各解像度プリセットの目標横幅 (null はオリジナル)。縦はアスペクト比から算出する。 */
export const VIDEO_RESOLUTION_WIDTHS: Record<VideoResolution, number | null> = {
	original: null,
	fhd: 1920,
	hd: 1280,
	sd: 854,
};

/** スライダーの並びに合わせて昇順（左が低fps、右が高fps） */
export const VIDEO_FRAME_RATES = [5, 15, 24, 30, 60] as const;
export type VideoFrameRate = typeof VIDEO_FRAME_RATES[number];

/** mediabunny の QualityLevel に対応するプリセット (弱い順) */
export const VIDEO_QUALITY_LEVELS = ['very-low', 'low', 'medium', 'high', 'very-high'] as const;
export type VideoQualityLevel = typeof VIDEO_QUALITY_LEVELS[number];

export type VideoCompressionSettings = {
	resolution: VideoResolution;
	frameRate: VideoFrameRate;
	quality: VideoQualityLevel;
};

export type CompressionSettings =
	| { kind: 'image'; settings: ImageCompressionSettings; }
	| { kind: 'video'; settings: VideoCompressionSettings; };

export const DEFAULT_IMAGE_COMPRESSION_SETTINGS: ImageCompressionSettings = {
	scale: 100,
	quality: 85,
};

export const DEFAULT_VIDEO_COMPRESSION_SETTINGS: VideoCompressionSettings = {
	resolution: 'hd',
	frameRate: 30,
	quality: 'medium',
};

function clamp(value: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, value));
}

export function getImageCompressionConfig(settings: ImageCompressionSettings, srcWidth: number, srcHeight: number): { maxWidth: number; maxHeight: number; quality: number; } {
	const scale = clamp(settings.scale, 10, 100) / 100;
	return {
		maxWidth: Math.max(1, Math.round(srcWidth * scale)),
		maxHeight: Math.max(1, Math.round(srcHeight * scale)),
		quality: clamp(settings.quality, 10, 100) / 100,
	};
}

/** 指定解像度での出力横幅。元動画より大きくはしない。 */
export function getVideoOutputWidth(settings: VideoCompressionSettings, srcWidth: number): number {
	const width = VIDEO_RESOLUTION_WIDTHS[settings.resolution];
	if (width == null) return srcWidth;
	return Math.min(width, srcWidth);
}

/** 指定解像度での出力サイズ。アスペクト比を維持する。 */
export function getVideoOutputSize(settings: VideoCompressionSettings, srcWidth: number, srcHeight: number): { width: number; height: number; } {
	const width = getVideoOutputWidth(settings, srcWidth);
	const height = srcWidth <= 0 ? srcHeight : Math.round(srcHeight * (width / srcWidth));
	return { width, height };
}
