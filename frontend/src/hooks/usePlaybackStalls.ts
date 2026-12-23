import { useEffect, useState } from 'react';

/** This many stalls within the window mean the connection cannot keep up. */
const STALL_COUNT = 3;
const STALL_WINDOW_MS = 120_000;
/** Shorter pauses are barely noticed. */
const MIN_STALL_MS = 500;
/** One stall this long is enough on its own. */
const LONG_STALL_MS = 10_000;
/** An unanswered report goes away, and can come back if the stalls go on. */
const REPORT_VISIBLE_MS = 15_000;

/**
 * Reports playback that keeps running out of data. Only stalls in the middle
 * of playback count: the first load, the buffering after a seek, a paused
 * video and a hidden tab are all expected to wait.
 *
 * `source` identifies the file being played, and null turns this off. A new
 * file starts counting from zero; a dismissed one is not reported again.
 */
export function usePlaybackStalls(media: HTMLMediaElement | null, source: string | null) {
    const [report, setReport] = useState<{ source: string; dismissed: boolean } | null>(null);
    if (report && report.source !== source) setReport(null);

    useEffect(() => {
        if (!media || !source) return;

        let flowing = false;
        let stalledAt: number | null = null;
        let longStallTimer: ReturnType<typeof setTimeout> | undefined;
        let stalls: number[] = [];

        const endStall = () => {
            clearTimeout(longStallTimer);
            stalledAt = null;
        };
        const reportStalls = () => {
            endStall();
            stalls = [];
            setReport((current) => (current?.source === source ? current : { source, dismissed: false }));
        };
        const handleWaiting = () => {
            if (!flowing || stalledAt !== null || media.paused || media.seeking || document.hidden) return;
            stalledAt = Date.now();
            longStallTimer = setTimeout(reportStalls, LONG_STALL_MS);
        };
        const handlePlaying = () => {
            flowing = true;
            if (stalledAt === null) return;
            const now = Date.now();
            if (now - stalledAt >= MIN_STALL_MS) {
                stalls = [...stalls.filter((at) => now - at < STALL_WINDOW_MS), now];
            }
            endStall();
            if (stalls.length >= STALL_COUNT) reportStalls();
        };
        // Until 'playing' says the new position (or file) plays.
        const handleInterruption = () => {
            flowing = false;
            endStall();
        };

        media.addEventListener('waiting', handleWaiting);
        media.addEventListener('playing', handlePlaying);
        media.addEventListener('seeking', handleInterruption);
        media.addEventListener('pause', handleInterruption);
        media.addEventListener('emptied', handleInterruption);
        return () => {
            endStall();
            media.removeEventListener('waiting', handleWaiting);
            media.removeEventListener('playing', handlePlaying);
            media.removeEventListener('seeking', handleInterruption);
            media.removeEventListener('pause', handleInterruption);
            media.removeEventListener('emptied', handleInterruption);
        };
    }, [media, source]);

    const isStalling = report !== null && report.source === source && !report.dismissed;
    useEffect(() => {
        if (!isStalling) return;
        const timer = setTimeout(() => setReport(null), REPORT_VISIBLE_MS);
        return () => clearTimeout(timer);
    }, [isStalling]);

    return {
        isStalling,
        dismiss: () => setReport(source ? { source, dismissed: true } : null),
    };
}
