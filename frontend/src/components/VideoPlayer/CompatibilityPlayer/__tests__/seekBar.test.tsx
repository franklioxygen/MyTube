import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type {
    PlaybackSnapshot,
    PlaybackStatus,
} from '../playbackEngine';

const harness = vi.hoisted(() => ({
    engines: [] as FakeEngine[],
    pendingSeeks: [] as Array<{ target: number; resolve: () => void }>,
    pendingSeekBys: [] as Array<{ delta: number; resolve: () => void }>,
    pendingToggles: [] as Array<{ resolve: () => void }>,
    pendingPlays: [] as Array<{ resolve: () => void }>,
}));

interface FakeEngine {
    options: {
        onChange: (snapshot: PlaybackSnapshot) => void;
        onSeeked?: (currentTime: number) => void;
        onEnded?: () => void;
    };
    seek: ReturnType<typeof vi.fn>;
    seekBy: ReturnType<typeof vi.fn>;
    toggle: ReturnType<typeof vi.fn>;
    play: ReturnType<typeof vi.fn>;
    pause: ReturnType<typeof vi.fn>;
}

vi.mock('../playbackEngine', () => ({
    CompatibilityPlaybackEngine: class {
        options: FakeEngine['options'];
        load = vi.fn(async () => undefined);
        play = vi.fn(
            () =>
                new Promise<void>((resolve) => {
                    harness.pendingPlays.push({ resolve });
                })
        );
        toggle = vi.fn(
            () =>
                new Promise<void>((resolve) => {
                    harness.pendingToggles.push({ resolve });
                })
        );
        pause = vi.fn(() => undefined);
        seekBy = vi.fn(
            (delta: number) =>
                new Promise<void>((resolve) => {
                    harness.pendingSeekBys.push({ delta, resolve });
                })
        );
        destroy = vi.fn(async () => undefined);
        // Held open so a test can decide when a seek finishes, the way the real
        // engine keeps one running across several drag updates.
        seek = vi.fn(
            (target: number) =>
                new Promise<void>((resolve) => {
                    harness.pendingSeeks.push({ target, resolve });
                })
        );

        constructor(_canvas: HTMLCanvasElement, options: FakeEngine['options']) {
            this.options = options;
            harness.engines.push(this as unknown as FakeEngine);
        }
    },
}));

vi.mock('../../../../utils/compatibilityMode/support', () => ({
    isCompatibilityModeSupported: () => true,
    getMissingCompatibilityModeApis: () => [],
}));

vi.mock('../../../../contexts/LanguageContext', () => ({
    useLanguage: () => ({ t: (key: string) => key }),
}));

vi.mock('../../../../hooks/useCompatibilityStatisticsWatchTracker', () => ({
    useCompatibilityStatisticsWatchTracker: () => ({ onEnded: vi.fn() }),
}));

// The real Slider needs layout to translate a drag into a value, which jsdom
// cannot provide; this stands in for the pointer gestures instead.
vi.mock('@mui/material', async () => {
    const actual = await vi.importActual<typeof import('@mui/material')>('@mui/material');
    return {
        ...actual,
        Slider: ({ value, disabled, onChange, onChangeCommitted, onMouseDown }: any) => (
            <input
                data-testid="seek-slider"
                role="slider"
                disabled={disabled}
                value={value}
                onMouseDown={onMouseDown}
                onChange={(event) =>
                    onChange?.(event, Number((event.target as HTMLInputElement).value))
                }
                onMouseUp={(event) =>
                    onChangeCommitted?.(
                        event,
                        Number((event.currentTarget as HTMLInputElement).value)
                    )
                }
            />
        ),
    };
});

import CompatibilityPlayer from '../index';
import { DEFAULT_PLAYER_SEEK_INTERVALS } from '../../../../utils/playerSeekIntervals';

const SHORT_SECONDS = DEFAULT_PLAYER_SEEK_INTERVALS.shortSeconds;

const snapshotOf = (overrides: Partial<PlaybackSnapshot> = {}): PlaybackSnapshot => ({
    status: 'paused' as PlaybackStatus,
    currentTime: 10,
    duration: 120,
    error: null,
    pipeline: 'test',
    unsupported: false,
    aspectRatio: 16 / 9,
    buffering: false,
    canSeek: true,
    ...overrides,
});

const renderPlayer = async ({
    status,
    ...props
}: { startTime?: number; status?: PlaybackStatus } = {}) => {
    const view = render(<CompatibilityPlayer src="clip.webm" {...props} />);
    const engine = harness.engines[0];
    await act(async () => {
        engine.options.onChange(snapshotOf(status ? { status } : {}));
    });
    return { engine, view };
};

const drag = (toSeconds: number) => {
    fireEvent.change(screen.getByTestId('seek-slider'), {
        target: { value: String(toSeconds) },
    });
};

const release = () => {
    fireEvent.mouseUp(screen.getByTestId('seek-slider'));
};

describe('D Mode progress bar seeking', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        harness.engines.length = 0;
        harness.pendingSeeks.length = 0;
        harness.pendingSeekBys.length = 0;
        harness.pendingToggles.length = 0;
        harness.pendingPlays.length = 0;
    });

    it('follows the drag without seeking until the thumb is released', async () => {
        const { engine } = await renderPlayer();

        drag(60);

        expect(engine.seek).not.toHaveBeenCalled();
        expect(screen.getByText('1:00')).toBeInTheDocument();

        release();

        expect(engine.seek).toHaveBeenCalledWith(60);
    });

    it('keeps showing the dragged position while the seek is still running', async () => {
        const { engine } = await renderPlayer();

        drag(60);
        release();

        // The engine is still playing out the old position until the seek lands.
        await act(async () => {
            engine.options.onChange(snapshotOf({ currentTime: 11 }));
        });

        expect(screen.getByText('1:00')).toBeInTheDocument();
        expect(screen.queryByText('0:11')).not.toBeInTheDocument();

        await act(async () => {
            harness.pendingSeeks[0].resolve();
        });
        await act(async () => {
            engine.options.onChange(snapshotOf({ currentTime: 60 }));
        });

        expect(screen.getByText('1:00')).toBeInTheDocument();
    });

    it('performs a release that lands while an earlier seek is still running', async () => {
        const { engine } = await renderPlayer();

        drag(60);
        release();
        expect(engine.seek).toHaveBeenCalledTimes(1);

        // The engine drops seeks issued mid-seek, so this one has to wait
        // rather than be forwarded and lost.
        drag(90);
        release();
        expect(engine.seek).toHaveBeenCalledTimes(1);

        await act(async () => {
            harness.pendingSeeks[0].resolve();
        });

        expect(engine.seek).toHaveBeenCalledTimes(2);
        expect(engine.seek).toHaveBeenLastCalledWith(90);
        expect(screen.getByText('1:30')).toBeInTheDocument();
    });

    it('performs a release made while the saved-position restore is running', async () => {
        render(<CompatibilityPlayer src="clip.webm" startTime={30} />);
        const engine = harness.engines[0];
        await act(async () => {
            engine.options.onChange(snapshotOf());
        });

        // The restore seek holds the engine, which would refuse any other.
        expect(engine.seek).toHaveBeenCalledTimes(1);
        expect(engine.seek).toHaveBeenCalledWith(30);

        drag(60);
        release();
        expect(engine.seek).toHaveBeenCalledTimes(1);

        await act(async () => {
            harness.pendingSeeks[0].resolve();
        });

        expect(engine.seek).toHaveBeenCalledTimes(2);
        expect(engine.seek).toHaveBeenLastCalledWith(60);
        expect(screen.getByText('1:00')).toBeInTheDocument();
    });

    it('performs a release made while a skip-button seek is running', async () => {
        const { engine } = await renderPlayer();

        fireEvent.click(screen.getAllByLabelText('seekForwardBy')[0]);
        expect(harness.pendingSeekBys).toEqual([
            expect.objectContaining({ delta: SHORT_SECONDS }),
        ]);

        drag(60);
        release();
        expect(engine.seek).not.toHaveBeenCalled();

        await act(async () => {
            harness.pendingSeekBys[0].resolve();
        });

        expect(engine.seek).toHaveBeenCalledWith(60);
    });

    it('stacks a skip onto the target a release is already heading for', async () => {
        const { engine } = await renderPlayer();

        drag(60);
        release();
        expect(engine.seek).toHaveBeenCalledWith(60);

        // The engine's clock still reads 0:10, so a skip counted from it would
        // land at 0:20. It has to count from where the release is going.
        fireEvent.click(screen.getAllByLabelText('seekForwardBy')[0]);
        await act(async () => {
            harness.pendingSeeks[0].resolve();
        });

        expect(engine.seekBy).not.toHaveBeenCalled();
        expect(engine.seek).toHaveBeenCalledTimes(2);
        expect(engine.seek).toHaveBeenLastCalledWith(60 + SHORT_SECONDS);
    });

    it('never lands a queued target on the video navigated to next', async () => {
        const { engine, view } = await renderPlayer();

        drag(60);
        release();
        drag(90);
        release();
        expect(engine.seek).toHaveBeenCalledTimes(1);

        view.rerender(<CompatibilityPlayer src="next-clip.webm" />);
        const nextEngine = harness.engines[1];
        expect(nextEngine).not.toBe(engine);

        await act(async () => {
            harness.pendingSeeks[0].resolve();
            nextEngine.options.onChange(snapshotOf({ currentTime: 0 }));
        });

        expect(nextEngine.seek).not.toHaveBeenCalled();
        // The bar opens on the new video, not on the abandoned scrub position.
        expect(screen.getByText('0:00')).toBeInTheDocument();
        expect(screen.queryByText('1:30')).not.toBeInTheDocument();
    });

    it('applies a pause pressed during a seek once the playhead lands', async () => {
        const { engine } = await renderPlayer({ status: 'playing' });

        drag(60);
        release();

        fireEvent.click(screen.getAllByLabelText('paused')[1]);
        // seek() restores the state it captured, so pausing now would be undone
        // on the way out; the press has to wait for the reposition.
        expect(engine.toggle).not.toHaveBeenCalled();
        expect(engine.pause).not.toHaveBeenCalled();

        await act(async () => {
            harness.pendingSeeks[0].resolve();
            engine.options.onChange(snapshotOf({ status: 'playing', currentTime: 60 }));
        });

        expect(engine.pause).toHaveBeenCalledTimes(1);
        expect(engine.play).not.toHaveBeenCalled();
    });

    it('applies a play pressed during a seek once the playhead lands', async () => {
        const { engine } = await renderPlayer();

        drag(60);
        release();

        fireEvent.click(screen.getAllByLabelText('playing')[1]);
        expect(engine.toggle).not.toHaveBeenCalled();

        await act(async () => {
            harness.pendingSeeks[0].resolve();
            engine.options.onChange(snapshotOf({ status: 'paused', currentTime: 60 }));
        });

        expect(engine.play).toHaveBeenCalledTimes(1);
        expect(engine.pause).not.toHaveBeenCalled();
    });

    it('leaves playback alone when two presses during one seek cancel out', async () => {
        const { engine } = await renderPlayer({ status: 'playing' });

        drag(60);
        release();

        fireEvent.click(screen.getAllByLabelText('paused')[1]);
        fireEvent.click(screen.getAllByLabelText('paused')[1]);

        await act(async () => {
            harness.pendingSeeks[0].resolve();
            engine.options.onChange(snapshotOf({ status: 'playing', currentTime: 60 }));
        });

        // Back to the state the reposition restored, so nothing to apply —
        // play() would restart the loops on an already-playing engine.
        expect(engine.play).not.toHaveBeenCalled();
        expect(engine.pause).not.toHaveBeenCalled();
    });

    it('performs a release made while replay rewinds an ended video', async () => {
        const { engine } = await renderPlayer({ status: 'ended' });

        fireEvent.click(screen.getAllByLabelText('playing')[1]);
        expect(harness.pendingToggles).toHaveLength(1);

        drag(60);
        release();
        // play() rewinds an ended source with a seek of its own, which would
        // refuse this one outright.
        expect(engine.seek).not.toHaveBeenCalled();

        await act(async () => {
            harness.pendingToggles[0].resolve();
        });

        expect(engine.seek).toHaveBeenCalledWith(60);
    });

    it('lets a queued restore follow-up finish before autoplay starts', async () => {
        render(<CompatibilityPlayer src="clip.webm" startTime={30} autoPlay />);
        const engine = harness.engines[0];
        await act(async () => {
            engine.options.onChange(snapshotOf());
        });

        drag(60);
        release();

        await act(async () => {
            harness.pendingSeeks[0].resolve();
        });

        // The queued seek captured the paused state, so autoplay starting now
        // would be put back to paused when that seek lands.
        expect(engine.seek).toHaveBeenLastCalledWith(60);
        expect(engine.play).not.toHaveBeenCalled();

        await act(async () => {
            harness.pendingSeeks[1].resolve();
        });

        expect(engine.play).toHaveBeenCalledTimes(1);
    });

    it('holds the queue until a deferred play has started', async () => {
        const { engine } = await renderPlayer();

        drag(60);
        release();
        fireEvent.click(screen.getAllByLabelText('playing')[1]);

        await act(async () => {
            harness.pendingSeeks[0].resolve();
            engine.options.onChange(snapshotOf({ status: 'paused', currentTime: 60 }));
        });

        expect(harness.pendingPlays).toHaveLength(1);

        // play() can sit in resumeClock() for over a second. A seek started in
        // that window would capture the pre-play state and put it back.
        drag(90);
        release();
        expect(engine.seek).toHaveBeenCalledTimes(1);

        await act(async () => {
            harness.pendingPlays[0].resolve();
        });

        expect(engine.seek).toHaveBeenLastCalledWith(90);
    });

    it('holds the queue until autoplay has started', async () => {
        render(<CompatibilityPlayer src="clip.webm" autoPlay />);
        const engine = harness.engines[0];
        await act(async () => {
            engine.options.onChange(snapshotOf());
        });

        expect(harness.pendingPlays).toHaveLength(1);

        drag(60);
        release();
        expect(engine.seek).not.toHaveBeenCalled();

        await act(async () => {
            harness.pendingPlays[0].resolve();
        });

        expect(engine.seek).toHaveBeenCalledWith(60);
    });

    it('stacks a skip onto the rewind when replaying an ended video', async () => {
        const { engine } = await renderPlayer({ status: 'ended' });

        fireEvent.click(screen.getAllByLabelText('playing')[1]);
        expect(harness.pendingToggles).toHaveLength(1);

        fireEvent.click(screen.getAllByLabelText('seekForwardBy')[0]);
        expect(engine.seekBy).not.toHaveBeenCalled();

        await act(async () => {
            harness.pendingToggles[0].resolve();
        });

        // The rewind lands at zero, so the skip counts from there.
        expect(engine.seek).toHaveBeenCalledWith(SHORT_SECONDS);
    });

    it('lets a second press cancel a play that is still starting', async () => {
        const { engine } = await renderPlayer();

        drag(60);
        release();
        fireEvent.click(screen.getAllByLabelText('playing')[1]);

        await act(async () => {
            harness.pendingSeeks[0].resolve();
            engine.options.onChange(snapshotOf({ status: 'paused', currentTime: 60 }));
        });
        expect(harness.pendingPlays).toHaveLength(1);

        // Pressing again while play() is still resuming the clock means stop,
        // and has to compose against the play being started rather than the
        // paused status the engine is still reporting.
        fireEvent.click(screen.getAllByLabelText('playing')[1]);

        await act(async () => {
            harness.pendingPlays[0].resolve();
            engine.options.onChange(snapshotOf({ status: 'playing', currentTime: 60 }));
        });

        expect(engine.pause).toHaveBeenCalledTimes(1);
    });

    it('performs a skip pressed while autoplay is still starting', async () => {
        render(<CompatibilityPlayer src="clip.webm" autoPlay />);
        const engine = harness.engines[0];
        await act(async () => {
            engine.options.onChange(snapshotOf());
        });
        expect(harness.pendingPlays).toHaveLength(1);

        fireEvent.click(screen.getAllByLabelText('seekForwardBy')[0]);
        expect(engine.seekBy).not.toHaveBeenCalled();

        await act(async () => {
            harness.pendingPlays[0].resolve();
        });

        // Counted from the position the engine last reported.
        expect(engine.seek).toHaveBeenCalledWith(10 + SHORT_SECONDS);
    });

    it('stacks a skip onto the one already running', async () => {
        const { engine } = await renderPlayer();

        fireEvent.click(screen.getAllByLabelText('seekForwardBy')[0]);
        expect(engine.seekBy).toHaveBeenCalledTimes(1);

        fireEvent.click(screen.getAllByLabelText('seekForwardBy')[0]);
        await act(async () => {
            harness.pendingSeekBys[0].resolve();
        });

        expect(engine.seek).toHaveBeenCalledWith(10 + SHORT_SECONDS * 2);
    });

    it('flags a completed seek in its time update', async () => {
        const onTimeUpdate = vi.fn();
        render(<CompatibilityPlayer src="clip.webm" onTimeUpdate={onTimeUpdate} />);
        const engine = harness.engines[0];

        await act(async () => {
            engine.options.onChange(snapshotOf({ status: 'playing', currentTime: 11 }));
        });
        expect(onTimeUpdate).toHaveBeenLastCalledWith(11);

        await act(async () => {
            engine.options.onSeeked?.(13);
        });
        expect(onTimeUpdate).toHaveBeenLastCalledWith(13, { seeked: true });
    });

    it('locks the bar for a source that cannot be repositioned', async () => {
        render(<CompatibilityPlayer src="clip.webm" />);
        await act(async () => {
            harness.engines[0].options.onChange(snapshotOf({ canSeek: false }));
        });

        expect(screen.getByTestId('seek-slider')).toBeDisabled();
    });
});

describe('D Mode picture overlays', () => {
    beforeEach(() => {
        harness.engines.length = 0;
    });

    it('stacks the busy indicator and transport above the danmaku canvas', async () => {
        render(<CompatibilityPlayer src="clip.webm" />);
        await act(async () => {
            harness.engines[0].options.onChange(snapshotOf({ buffering: true }));
        });

        const danmakuCanvasZIndex = 2;
        const busyIndicator = screen.getByText('loadingVideo').parentElement as HTMLElement;
        const transport = document.querySelector('.compat-primary')?.parentElement?.parentElement as HTMLElement;

        expect(Number(getComputedStyle(busyIndicator).zIndex)).toBeGreaterThan(danmakuCanvasZIndex);
        expect(Number(getComputedStyle(transport).zIndex)).toBeGreaterThan(danmakuCanvasZIndex);
    });
});

describe('D Mode SponsorBlock skipping', () => {
    const sponsor = {
        uuid: 's1', category: 'sponsor', actionType: 'skip', start: 20, end: 30, videoDuration: 0,
    } as const;

    beforeEach(() => {
        vi.clearAllMocks();
        harness.engines.length = 0;
        harness.pendingSeeks.length = 0;
        harness.pendingSeekBys.length = 0;
        harness.pendingToggles.length = 0;
        harness.pendingPlays.length = 0;
        localStorage.removeItem('sponsorBlockAutoSkip');
    });

    const renderWithSegments = async (shortSeconds = SHORT_SECONDS) => {
        render(
            <CompatibilityPlayer
                src="clip.webm"
                sponsorSegments={[sponsor]}
                sponsorBlockCategories={{ sponsor: 'auto' }}
                seekIntervals={{ ...DEFAULT_PLAYER_SEEK_INTERVALS, shortSeconds }}
            />
        );
        const engine = harness.engines[0];
        await act(async () => {
            engine.options.onChange(snapshotOf({ currentTime: 10 }));
        });
        return engine;
    };
    const playAt = (engine: FakeEngine, currentTime: number) =>
        act(async () => {
            engine.options.onChange(snapshotOf({ status: 'playing', currentTime }));
        });

    it('marks the segment on the bar and skips exactly to its end when playback walks in', async () => {
        const engine = await renderWithSegments();
        expect(screen.getByTestId('progress-segments').children).toHaveLength(1);

        await playAt(engine, 19.8);
        await playAt(engine, 20.05);

        // Exact, so the engine does not resume at the keyframe before 30.
        expect(engine.seek).toHaveBeenCalledExactlyOnceWith(30, { exact: true, toEnd: false });
        expect(screen.getByRole('status')).toHaveTextContent('sponsorBlockSkipped');
    });

    it('does not read its own skip as playback, and undoes it exactly', async () => {
        const engine = await renderWithSegments();
        await playAt(engine, 19.8);
        await playAt(engine, 20.05);
        // The engine reports the position it is leaving until the seek lands.
        await playAt(engine, 20.25);
        expect(engine.seek).toHaveBeenCalledTimes(1);

        await act(async () => {
            engine.options.onSeeked?.(30);
            harness.pendingSeeks[0].resolve();
        });
        await playAt(engine, 30.2);
        expect(engine.seek).toHaveBeenCalledTimes(1);

        fireEvent.click(screen.getByRole('button', { name: /sponsorBlockUndo/ }));
        expect(engine.seek).toHaveBeenLastCalledWith(20, { exact: true, toEnd: false });
    });

    it('only offers a button when a skip button moves the viewer just inside', async () => {
        const engine = await renderWithSegments(1);
        await playAt(engine, 19.5);

        // One second on is as far as playback itself goes in a step.
        fireEvent.click(screen.getAllByLabelText('seekForwardBy')[0]);
        // A reposition made while playing resumes before it returns, so the
        // engine reports the new position while the seek is still open.
        await act(async () => {
            engine.options.onSeeked?.(20.5);
        });
        await playAt(engine, 20.5);
        await act(async () => {
            harness.pendingSeekBys[0].resolve();
        });
        await playAt(engine, 20.7);

        expect(engine.seek).not.toHaveBeenCalled();
        expect(screen.getByRole('button', { name: /sponsorBlockSkip/ })).toBeInTheDocument();
    });

    it('only offers a button when the viewer drags a little way into the segment', async () => {
        const engine = await renderWithSegments();
        await playAt(engine, 19.8);

        // As far as one playback step, but a seek: it must not count as walking in.
        drag(20.6);
        release();
        // A seek made while playing resumes playback before it returns, so a
        // playing snapshot at the new position arrives while it is still open.
        await act(async () => {
            engine.options.onSeeked?.(20.6);
        });
        await playAt(engine, 20.6);
        await act(async () => {
            harness.pendingSeeks[0].resolve();
        });
        await playAt(engine, 20.8);

        expect(engine.seek).toHaveBeenCalledExactlyOnceWith(20.6);
        expect(screen.getByRole('button', { name: /sponsorBlockSkip/ })).toBeInTheDocument();
    });

    it('offers a button instead once automatic skipping is turned off on the strip', async () => {
        const engine = await renderWithSegments();
        fireEvent.click(screen.getByRole('button', { name: 'sponsorBlockAutoSkipOn' }));

        await playAt(engine, 19.8);
        await playAt(engine, 20.05);

        expect(engine.seek).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole('button', { name: /sponsorBlockSkip/ }));
        expect(engine.seek).toHaveBeenCalledExactlyOnceWith(30, { exact: true, toEnd: false });
        expect(localStorage.getItem('sponsorBlockAutoSkip')).toBe('off');
    });

    it('skips a segment that runs through the end all the way to the end', async () => {
        render(
            <CompatibilityPlayer
                src="clip.webm"
                sponsorSegments={[{ ...sponsor, uuid: 'outro', category: 'outro', start: 110, end: 120 }]}
                sponsorBlockCategories={{ outro: 'auto' }}
            />
        );
        const engine = harness.engines[0];
        await playAt(engine, 109.8);
        await playAt(engine, 110.05);

        expect(engine.seek).toHaveBeenCalledExactlyOnceWith(120, { exact: true, toEnd: true });
    });

    it('leaves a file that cannot seek alone, as its seek controls do', async () => {
        render(
            <CompatibilityPlayer
                src="clip.webm"
                sponsorSegments={[sponsor]}
                sponsorBlockCategories={{ sponsor: 'auto' }}
            />
        );
        const engine = harness.engines[0];
        for (const currentTime of [19.8, 20.05]) {
            await act(async () => {
                engine.options.onChange(snapshotOf({ status: 'playing', currentTime, canSeek: false }));
            });
        }

        expect(engine.seek).not.toHaveBeenCalled();
        expect(screen.queryByTestId('progress-segments')).toBeNull();
        expect(screen.queryByRole('status')).toBeNull();
    });

    it('shows nothing for a video without segments', async () => {
        render(<CompatibilityPlayer src="clip.webm" />);
        await act(async () => {
            harness.engines[0].options.onChange(snapshotOf({ status: 'playing', currentTime: 20 }));
        });

        expect(screen.queryByTestId('progress-segments')).toBeNull();
        expect(screen.queryByRole('button', { name: /sponsorBlock/ })).toBeNull();
    });
});

describe('D Mode source failure', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        harness.engines.length = 0;
    });

    it('reports a failed source once, so the page can fall back to another file', async () => {
        const onSourceError = vi.fn();
        render(<CompatibilityPlayer src="variant.mp4" onSourceError={onSourceError} />);
        const engine = harness.engines[0];

        await act(async () => {
            engine.options.onChange(snapshotOf({ status: 'loading' }));
        });
        expect(onSourceError).not.toHaveBeenCalled();

        await act(async () => {
            engine.options.onChange(snapshotOf({ status: 'error', error: 'HTTP 404' }));
            engine.options.onChange(snapshotOf({ status: 'error', error: 'HTTP 404' }));
        });
        expect(onSourceError).toHaveBeenCalledTimes(1);
    });
});
