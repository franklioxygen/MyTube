export interface DanmakuEvent {
    time: number;
    text: string;
    mode: 'scroll' | 'top' | 'bottom';
    color: string;
    fontSize: number;
}
export interface DanmakuTrack {
    status: 'none' | 'ready' | 'empty' | 'error';
    loading: boolean;
    revision?: string;
    eventCount: number;
    ignoredCount: number;
    lastError?: string;
}

export interface DanmakuPlacement extends DanmakuEvent { end: number; lane: number; width: number; y: number }

/** Viewer preferences that decide where comments may go, so changing one means a new layout. */
export interface DanmakuDisplay {
    /** Share of the picture's height, measured from the top, that comments may use. */
    area: number;
    /** Multiplies each comment's own text size. */
    scale: number;
    /** Multiplies how fast scrolling comments cross the picture. */
    speed: number;
}
export const DEFAULT_DANMAKU_DISPLAY: DanmakuDisplay = { area: 1, scale: 1, speed: 1 };
// Keyed so stored preferences never depend on the order the choices are shown in.
export const DANMAKU_AREAS = { quarter: 1 / 4, third: 1 / 3, half: 1 / 2, full: 1 } as const;
export type DanmakuArea = keyof typeof DANMAKU_AREAS;

export interface DanmakuLayout {
    placed: DanmakuPlacement[];
    /** The longest time any comment stays on screen, which bounds the search for visible ones. */
    longest: number;
    /** How many comments one frame may draw. */
    limit: number;
}

const SCROLL_SECONDS = 8;
const FIXED_SECONDS = 4;
const ROW_HEIGHT = 32;
const TOP_INSET = 8;
// Even the full area stops short of the control bar and burned-in subtitles.
const FULL_AREA_BOTTOM = 0.8;

// Below this much room the settings popover cannot show its header and display controls.
const MIN_PANEL_ROOM = 280;
// The viewport margin MUI keeps around a popover, plus the gap to its trigger.
const PANEL_INSET = 24;

/**
 * Where the settings popover opens relative to its trigger. Below is preferred because it keeps
 * the picture in view while adjusting it; fullscreen controls sit at the screen edge and leave no
 * room there. The height is capped to the chosen side so the panel never covers its trigger.
 */
export function danmakuPanelPlacement(anchorTop: number, anchorBottom: number, viewportHeight: number) {
    const below = viewportHeight - anchorBottom;
    const opensUp = below < MIN_PANEL_ROOM && anchorTop > below;
    return { opensUp, maxHeight: (opensUp ? anchorTop : below) - PANEL_INSET };
}

/**
 * Allocate bounded, non-overlapping rows once per viewport/track/display, using content time.
 * Top comments take the area's first row, bottom comments its last, and scrolling ones the rows
 * between. Only rows that fit are used: below three, scrolling comments get them all and fixed
 * ones are left out, since they are the fewest and scrolling ones carry most of a track.
 */
export function layoutDanmaku(events: DanmakuEvent[], width: number, height: number,
    measure: (text: string, size: number) => number, display: DanmakuDisplay = DEFAULT_DANMAKU_DISPLAY): DanmakuLayout {
    const row = ROW_HEIGHT * display.scale;
    const rows = Math.max(0, Math.floor((height * Math.min(display.area, FULL_AREA_BOTTOM) - TOP_INSET) / row));
    const fixedRows = rows >= 3;
    const lanes = fixedRows ? rows - 2 : rows;
    const scrollSeconds = SCROLL_SECONDS / display.speed;
    const scroll: Array<DanmakuPlacement | undefined> = Array(lanes);
    const fixed = { top: [0], bottom: [0] };
    const placed: DanmakuPlacement[] = [];
    // A small screen and dense source must not make preprocessing or rendering unbounded.
    for (const event of events.slice(0, 100_000)) {
        const size = Math.min(28, Math.max(14, event.fontSize));
        // Text width grows in proportion to its size, so one measurement serves every scale.
        const textWidth = Math.min(width * 2, measure(event.text, size) * display.scale);
        const duration = event.mode === 'scroll' ? scrollSeconds : FIXED_SECONDS;
        let lane: number;
        if (event.mode === 'scroll') {
            const speed = (width + textWidth) / duration;
            lane = scroll.findIndex(previous => {
                if (!previous || previous.end <= event.time) return true;
                const previousSpeed = (width + previous.width) / scrollSeconds;
                const elapsed = event.time - previous.time;
                const gap = previousSpeed * elapsed - previous.width;
                // New text must enter behind its predecessor and never catch it before exit.
                return gap > 20 && (speed <= previousSpeed || gap - 20 >= (speed - previousSpeed) * (previous.end - event.time));
            });
        } else {
            lane = fixedRows ? fixed[event.mode].findIndex(end => end <= event.time) : -1;
        }
        if (lane < 0) continue;
        const rowIndex = event.mode === 'top' ? 0 : event.mode === 'bottom' ? rows - 1 : fixedRows ? lane + 1 : lane;
        const item = { ...event, fontSize: size * display.scale, width: textWidth, lane, y: TOP_INSET + rowIndex * row, end: event.time + duration };
        placed.push(item);
        if (event.mode === 'scroll') scroll[lane] = item;
        else fixed[event.mode][lane] = item.end;
    }
    // Three comments a row, which is what the original twelve rows allowed.
    return { placed, longest: Math.max(scrollSeconds, FIXED_SECONDS), limit: rows * 3 };
}

/** Binary search avoids scanning a long video's entire timeline on every animation frame. */
export function visibleDanmaku({ placed: events, longest, limit }: DanmakuLayout, time: number): DanmakuPlacement[] {
    let low = 0, high = events.length;
    while (low < high) {
        const middle = (low + high) >>> 1;
        if (events[middle].time < time - longest) low = middle + 1;
        else high = middle;
    }
    const visible: DanmakuPlacement[] = [];
    for (let index = low; index < events.length && events[index].time <= time; index++) {
        if (events[index].end > time) visible.push(events[index]);
        if (visible.length >= limit) break;
    }
    return visible;
}
