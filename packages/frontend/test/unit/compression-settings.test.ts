/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, expect, test } from 'vitest';
import {
	DEFAULT_IMAGE_COMPRESSION_SETTINGS,
	DEFAULT_VIDEO_COMPRESSION_SETTINGS,
	getImageCompressionConfig,
	getVideoOutputSize,
	getVideoOutputWidth,
} from '@/scripts/compression-settings/index.js';

describe('getImageCompressionConfig', () => {
	test('解像度と品質を百分率で受け取り、ピクセルと0-1の品質に変換する', () => {
		const config = getImageCompressionConfig({ scale: 50, quality: 80 }, 4000, 3000);
		expect(config).toEqual({ maxWidth: 2000, maxHeight: 1500, quality: 0.8 });
	});

	test('100%指定では元の解像度を維持する', () => {
		const config = getImageCompressionConfig({ scale: 100, quality: 100 }, 1234, 567);
		expect(config.maxWidth).toBe(1234);
		expect(config.maxHeight).toBe(567);
		expect(config.quality).toBe(1);
	});

	test('範囲外の値は 10-100% に丸める', () => {
		const low = getImageCompressionConfig({ scale: 0, quality: 0 }, 1000, 1000);
		expect(low.maxWidth).toBe(100);
		expect(low.quality).toBe(0.1);

		const high = getImageCompressionConfig({ scale: 400, quality: 400 }, 1000, 1000);
		expect(high.maxWidth).toBe(1000);
		expect(high.quality).toBe(1);
	});

	test('極端に小さい画像でも最低1pxは確保する', () => {
		const config = getImageCompressionConfig({ scale: 10, quality: 50 }, 4, 2);
		expect(config.maxWidth).toBeGreaterThanOrEqual(1);
		expect(config.maxHeight).toBeGreaterThanOrEqual(1);
	});
});

describe('getVideoOutputWidth', () => {
	test('プリセットごとの横幅を返す', () => {
		const base = DEFAULT_VIDEO_COMPRESSION_SETTINGS;
		expect(getVideoOutputWidth({ ...base, resolution: 'fhd' }, 3840)).toBe(1920);
		expect(getVideoOutputWidth({ ...base, resolution: 'hd' }, 3840)).toBe(1280);
		expect(getVideoOutputWidth({ ...base, resolution: 'sd' }, 3840)).toBe(854);
	});

	test('元動画より大きくはしない', () => {
		const base = DEFAULT_VIDEO_COMPRESSION_SETTINGS;
		expect(getVideoOutputWidth({ ...base, resolution: 'fhd' }, 1280)).toBe(1280);
	});

	test('オリジナル指定では元の横幅をそのまま返す', () => {
		const base = DEFAULT_VIDEO_COMPRESSION_SETTINGS;
		expect(getVideoOutputWidth({ ...base, resolution: 'original' }, 640)).toBe(640);
	});
});

describe('getVideoOutputSize', () => {
	test('アスペクト比を維持して高さを算出する', () => {
		const base = DEFAULT_VIDEO_COMPRESSION_SETTINGS;
		expect(getVideoOutputSize({ ...base, resolution: 'hd' }, 3840, 2160)).toEqual({ width: 1280, height: 720 });
		expect(getVideoOutputSize({ ...base, resolution: 'sd' }, 1920, 1080)).toEqual({ width: 854, height: 480 });
	});

	test('縦動画でもアスペクト比を維持する', () => {
		const base = DEFAULT_VIDEO_COMPRESSION_SETTINGS;
		expect(getVideoOutputSize({ ...base, resolution: 'hd' }, 1080, 1920)).toEqual({ width: 1080, height: 1920 });
	});

	test('元動画が小さい場合はオリジナルサイズを返す', () => {
		const base = DEFAULT_VIDEO_COMPRESSION_SETTINGS;
		expect(getVideoOutputSize({ ...base, resolution: 'fhd' }, 640, 360)).toEqual({ width: 640, height: 360 });
	});
});

describe('defaults', () => {
	test('既定値は範囲内に収まっている', () => {
		expect(DEFAULT_IMAGE_COMPRESSION_SETTINGS.scale).toBeGreaterThanOrEqual(10);
		expect(DEFAULT_IMAGE_COMPRESSION_SETTINGS.quality).toBeLessThanOrEqual(100);
		expect(DEFAULT_VIDEO_COMPRESSION_SETTINGS.frameRate).toBeGreaterThan(0);
	});
});
