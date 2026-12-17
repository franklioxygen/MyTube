import { afterEach, describe, expect, it } from 'vitest';
import { getAvailablePlayers, getPlayerUrl, isAndroid, isIOS, isMac, isSafari, isWindows } from '../playerUtils';

describe('playerUtils', () => {
    const originalUserAgent = navigator.userAgent;

    // Helper to mock user agent
    const mockUserAgent = (userAgent: string) => {
        Object.defineProperty(navigator, 'userAgent', {
            value: userAgent,
            writable: true,
        });
    };

    afterEach(() => {
        mockUserAgent(originalUserAgent);
    });

    describe('Platform Detection', () => {
        it('should detect Mac', () => {
            mockUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)');
            expect(isMac()).toBe(true);
        });

         it('should detect Windows', () => {
            mockUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64)');
            expect(isWindows()).toBe(true);
        });

        it('should detect iOS', () => {
            mockUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)');
            expect(isIOS()).toBe(true);
        });
        
         it('should detect Android', () => {
            mockUserAgent('Mozilla/5.0 (Linux; Android 10; SM-G960U)');
            expect(isAndroid()).toBe(true);
        });

        it('should detect desktop Safari', () => {
            mockUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.5.2 Safari/605.1.15');
            expect(isSafari()).toBe(true);
        });

        it('should detect iOS Safari', () => {
            mockUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
            expect(isSafari()).toBe(true);
        });

        it('should not report Chrome as Safari despite its Safari UA token', () => {
            mockUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36');
            expect(isSafari()).toBe(false);
        });
    });

    describe('getAvailablePlayers', () => {
        it('should return Mac players on Mac', () => {
            mockUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)');
            const players = getAvailablePlayers();
            const playerIds = players.map(p => p.id);
            expect(playerIds).toContain('vlc');
            expect(playerIds).toContain('iina');
            expect(playerIds).toContain('infuse');
        });

        it('should return Windows players on Windows', () => {
            mockUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64)');
            const players = getAvailablePlayers();
            const playerIds = players.map(p => p.id);
            expect(playerIds).toContain('vlc');
            expect(playerIds).toContain('potplayer');
        });

        it('should offer the system player on Android only', () => {
            mockUserAgent('Mozilla/5.0 (Linux; Android 10; SM-G960U)');
            const system = getAvailablePlayers().find(p => p.id === 'system');
            expect(system?.labelKey).toBe('systemPlayer');

            for (const userAgent of [
                'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)',
                'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
                'Mozilla/5.0 (X11; Linux x86_64)',
            ]) {
                mockUserAgent(userAgent);
                expect(getAvailablePlayers().map(p => p.id)).not.toContain('system');
            }
        });
    });

    describe('getPlayerUrl', () => {
        const videoUrl = 'http://example.com/video.mp4';
        const encodedUrl = encodeURIComponent(videoUrl);

        it('should return correct VLC url', () => {
            expect(getPlayerUrl('vlc', videoUrl)).toBe(`vlc://${videoUrl}`);
        });

        it('should return correct IINA url', () => {
            expect(getPlayerUrl('iina', videoUrl)).toBe(`iina://weblink?url=${encodedUrl}`);
        });

        it('should return correct Infuse url', () => {
            expect(getPlayerUrl('infuse', videoUrl)).toBe(`infuse://x-callback-url/play?url=${encodedUrl}`);
        });

        it('should return a system player intent url with no package', () => {
            expect(getPlayerUrl('system', videoUrl)).toBe(
                `intent:${videoUrl}#Intent;action=android.intent.action.VIEW;type=video/*;end`
            );
            expect(getPlayerUrl('system', videoUrl, 'video')).toContain('type=video/*;');
        });

        it('should ask for an audio player for audio items', () => {
            expect(getPlayerUrl('system', videoUrl, 'audio')).toBe(
                `intent:${videoUrl}#Intent;action=android.intent.action.VIEW;type=audio/*;end`
            );
        });

        it('should return empty string for invalid inputs', () => {
            expect(getPlayerUrl('', videoUrl)).toBe('');
            expect(getPlayerUrl('vlc', '')).toBe('');
        });
    });
});
