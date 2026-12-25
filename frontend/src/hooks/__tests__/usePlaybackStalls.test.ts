import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { usePlaybackStalls } from '../usePlaybackStalls';

const createMedia = () => {
    const media = document.createElement('video');
    const state = { paused: false, seeking: false };
    Object.defineProperty(media, 'paused', { get: () => state.paused });
    Object.defineProperty(media, 'seeking', { get: () => state.seeking });
    const fire = (type: string) => act(() => { media.dispatchEvent(new Event(type)); });
    const wait = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
    const stall = (ms = 1000) => {
        fire('waiting');
        wait(ms);
        fire('playing');
    };
    return { media, state, fire, wait, stall };
};

describe('usePlaybackStalls', () => {
    beforeEach(() => { vi.useFakeTimers(); });
    afterEach(() => { vi.useRealTimers(); });

    const setup = (source: string | null = 'original') => {
        const player = createMedia();
        const hook = renderHook(({ src }) => usePlaybackStalls(player.media, src), {
            initialProps: { src: source },
        });
        return { ...player, ...hook };
    };

    it('reports the third stall within two minutes', () => {
        const { result, fire, stall } = setup();
        fire('playing');
        stall();
        stall();
        expect(result.current.isStalling).toBe(false);
        stall();
        expect(result.current.isStalling).toBe(true);
    });

    it('reports one long stall while it is still going on', () => {
        const { result, fire, wait } = setup();
        fire('playing');
        fire('waiting');
        wait(9_000);
        expect(result.current.isStalling).toBe(false);
        wait(1_000);
        expect(result.current.isStalling).toBe(true);
    });

    it('ignores stalls that are short or far apart', () => {
        const { result, fire, wait, stall } = setup();
        fire('playing');
        for (let i = 0; i < 5; i += 1) stall(200);
        for (let i = 0; i < 5; i += 1) {
            stall();
            wait(70_000);
        }
        expect(result.current.isStalling).toBe(false);
    });

    it('ignores the first load, buffering after a seek, and a paused video', () => {
        const { result, state, fire, wait } = setup();
        // First load.
        fire('waiting');
        wait(20_000);
        fire('playing');
        // Seeks, including the wait that goes on after the seek itself ended.
        for (let i = 0; i < 4; i += 1) {
            state.seeking = true;
            fire('seeking');
            state.seeking = false;
            fire('waiting');
            wait(11_000);
            fire('playing');
        }
        // Paused in the middle of a stall.
        fire('waiting');
        state.paused = true;
        fire('pause');
        wait(20_000);
        expect(result.current.isStalling).toBe(false);
    });

    it('goes away unanswered, and comes back when the stalls go on', () => {
        const { result, fire, wait, stall } = setup();
        fire('playing');
        for (let i = 0; i < 3; i += 1) stall();
        wait(15_000);
        expect(result.current.isStalling).toBe(false);
        for (let i = 0; i < 3; i += 1) stall();
        expect(result.current.isStalling).toBe(true);
    });

    it('stays away for a dismissed file and starts over for another one', () => {
        const { result, rerender, fire, stall } = setup();
        fire('playing');
        for (let i = 0; i < 3; i += 1) stall();
        act(() => result.current.dismiss());
        for (let i = 0; i < 3; i += 1) stall();
        expect(result.current.isStalling).toBe(false);

        rerender({ src: '480' });
        fire('playing');
        stall();
        stall();
        expect(result.current.isStalling).toBe(false);
        stall();
        expect(result.current.isStalling).toBe(true);

        // Back on the first file, it stays dismissed however much it stalls.
        rerender({ src: 'original' });
        expect(result.current.isStalling).toBe(false);
        fire('playing');
        for (let i = 0; i < 3; i += 1) stall();
        expect(result.current.isStalling).toBe(false);
    });

    it('drops a stall that is still going on when the tab is hidden', () => {
        const hidden = vi.spyOn(document, 'hidden', 'get');
        const setHidden = (value: boolean) => {
            hidden.mockReturnValue(value);
            act(() => { document.dispatchEvent(new Event('visibilitychange')); });
        };
        const { result, fire, wait, stall } = setup();
        fire('playing');
        stall();
        stall();
        // Back before the ten seconds are over: neither a long stall nor a third short one.
        fire('waiting');
        wait(2_000);
        setHidden(true);
        wait(6_000);
        setHidden(false);
        wait(5_000);
        fire('playing');
        expect(result.current.isStalling).toBe(false);

        // Stalls in view count again.
        stall();
        expect(result.current.isStalling).toBe(true);
        hidden.mockRestore();
    });

    it('watches nothing without a source', () => {
        const { result, fire, stall } = setup(null);
        fire('playing');
        for (let i = 0; i < 4; i += 1) stall();
        expect(result.current.isStalling).toBe(false);
    });
});
