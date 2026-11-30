import { describe, expect, it } from 'vitest';
import { DEFAULT_DANMAKU_DISPLAY, danmakuPanelPlacement, layoutDanmaku, visibleDanmaku, type DanmakuEvent } from '../danmaku';
const event = (time: number, mode: DanmakuEvent['mode'] = 'scroll', text = 'Comment'): DanmakuEvent => ({ time, mode, text, fontSize: 25, color: '#ffffff' });
const measure = (text: string) => text.length * 12;
describe('danmaku content timeline', () => {
    it('supports paused, resumed, backward and forward seeks without an accumulated animation clock', () => {
        const layout = layoutDanmaku([event(1), event(20), event(40, 'top')], 640, 360, measure);
        expect(visibleDanmaku(layout, 2).map(item => item.time)).toEqual([1]);
        expect(visibleDanmaku(layout, 2)).toEqual(visibleDanmaku(layout, 2));
        expect(visibleDanmaku(layout, 21).map(item => item.time)).toEqual([20]);
        expect(visibleDanmaku(layout, 41).map(item => item.time)).toEqual([40]);
        expect(visibleDanmaku(layout, 2).map(item => item.time)).toEqual([1]);
        expect(visibleDanmaku(layout, 200)).toEqual([]);
    });
    it('drops excess density rather than overlapping concurrent comments in the same lane', () => {
        const { placed } = layoutDanmaku(Array.from({ length: 5000 }, () => event(1)), 390, 220, measure);
        expect(placed.length).toBeLessThanOrEqual(3);
        expect(new Set(placed.map(item => item.lane)).size).toBe(placed.length);
    });
    it('does not place a faster long comment where it would catch its predecessor', () => {
        // A quarter of this picture holds one scrolling row.
        const layout = layoutDanmaku([event(0, 'scroll', 'x'), event(1, 'scroll', 'a'.repeat(100))], 390, 180, measure, { ...DEFAULT_DANMAKU_DISPLAY, area: 1 / 4 });
        expect(layout.placed).toHaveLength(1);
    });
    it('keeps top and bottom comments fixed for four content seconds and frees the lane afterwards', () => {
        const layout = layoutDanmaku([event(0, 'top'), event(0, 'bottom'), event(1, 'top'), event(4, 'top')], 640, 360, measure);
        expect(layout.placed).toHaveLength(3);
        expect(visibleDanmaku(layout, 3).map(item => item.mode)).toEqual(['top', 'bottom']);
        expect(visibleDanmaku(layout, 4).map(item => item.mode)).toEqual(['top']);
    });
});
describe('danmaku display preferences', () => {
    const crowd = [event(0, 'top'), event(0, 'bottom'), ...Array.from({ length: 50 }, () => event(0))];
    it('keeps every comment, bottom ones included, inside the top third', () => {
        const { placed } = layoutDanmaku(crowd, 640, 720, measure, { ...DEFAULT_DANMAKU_DISPLAY, area: 1 / 3 });
        expect(Math.max(...placed.map(item => item.y + 32))).toBeLessThanOrEqual(240);
        expect(placed.find(item => item.mode === 'top')?.y).toBe(8);
        expect(placed.find(item => item.mode === 'bottom')?.y).toBe(Math.max(...placed.map(item => item.y)));
        // A full area uses more of the picture, but still stops above the control bar.
        const full = layoutDanmaku(crowd, 640, 720, measure).placed;
        expect(full.length).toBeGreaterThan(placed.length);
        expect(Math.max(...full.map(item => item.y + 32))).toBeLessThanOrEqual(720 * 0.8);
    });
    it('uses only the rows a short picture\'s area holds, leaving fixed comments out below three', () => {
        const quarter = { ...DEFAULT_DANMAKU_DISPLAY, area: 1 / 4 };
        // A 45px quarter holds one row: scrolling comments keep it, inside the area.
        const { placed } = layoutDanmaku(crowd, 390, 180, measure, quarter);
        expect(placed.map(item => [item.mode, item.y])).toEqual([['scroll', 8]]);
        // Two rows both scroll.
        expect(layoutDanmaku(crowd, 390, 240, measure, { ...quarter, area: 1 / 3 }).placed.map(item => item.y)).toEqual([8, 40]);
        // No row fits at double size, so nothing is drawn rather than spilling out.
        expect(layoutDanmaku(crowd, 390, 180, measure, { ...quarter, scale: 2 }).placed).toEqual([]);
    });
    it('scales text, its measured width and the rows it needs without measuring at the new size', () => {
        const sizes: number[] = [];
        const counting = (text: string, size: number) => { sizes.push(size); return measure(text); };
        const normal = layoutDanmaku(crowd, 640, 720, counting).placed;
        const large = layoutDanmaku(crowd, 640, 720, counting, { ...DEFAULT_DANMAKU_DISPLAY, scale: 2 }).placed;
        expect(new Set(sizes)).toEqual(new Set([25]));
        expect(large[2]).toMatchObject({ fontSize: 50, width: normal[2].width * 2 });
        expect(large.length).toBeLessThan(normal.length);
        expect(new Set(large.map(item => item.y)).size).toBe(large.length);
    });
    it('changes how long scrolling comments stay on screen, but not fixed ones', () => {
        const slow = layoutDanmaku([event(0), event(0, 'top')], 640, 360, measure, { ...DEFAULT_DANMAKU_DISPLAY, speed: 0.5 });
        expect(visibleDanmaku(slow, 15).map(item => item.mode)).toEqual(['scroll']);
        const fast = layoutDanmaku([event(0)], 640, 360, measure, { ...DEFAULT_DANMAKU_DISPLAY, speed: 2 });
        expect(visibleDanmaku(fast, 3.9)).toHaveLength(1);
        expect(visibleDanmaku(fast, 4)).toEqual([]);
    });
    it('draws everything a tall area holds instead of a fixed number of comments', () => {
        // Comments two seconds apart share a row; three generations are on screen together.
        const layout = layoutDanmaku([0, 2, 4].flatMap(time => Array.from({ length: 30 }, () => event(time))), 640, 1080, measure);
        expect(visibleDanmaku(layout, 4.5).length).toBe(layout.placed.length);
        expect(layout.placed.length).toBeGreaterThan(36);
    });
});
describe('danmaku settings popover placement', () => {
    it('opens below while there is room, capped so it stays on screen', () => {
        expect(danmakuPanelPlacement(382, 418, 800)).toEqual({ opensUp: false, maxHeight: 358 });
    });
    it('opens above controls at the bottom of the screen, capped so it cannot cover them', () => {
        expect(danmakuPanelPlacement(752, 788, 800)).toEqual({ opensUp: true, maxHeight: 728 });
    });
    it('stays below when neither side has room and above is the smaller one', () => {
        expect(danmakuPanelPlacement(100, 136, 360)).toEqual({ opensUp: false, maxHeight: 200 });
    });
});
