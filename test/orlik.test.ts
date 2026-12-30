import { describe, expect, it } from 'vitest';
import { brandOf } from '../src/shared/brands';
import { pitches } from '../src/worker/pitches';

const box = (l: number, w: number) => [100, 100, 100 + l, 100, 100 + l, 100 + w, 100, 100 + w];
const what = (l: number, w: number, tag: string, estates = true) => pitches([{ ring: box(l, w), kind: 'pitch', tag }], [], false, () => false, [], estates)[0];

describe('estate pitches', () => {
  it('turns a small football pitch into an orlik of its own size', () => { const p = what(62, 30, 'soccer'); expect(p.game).toBe('orlik'); expect(p.l).toBeCloseTo(31, 0); expect(p.w).toBeCloseTo(15, 0); });
  it('keeps a full pitch', () => expect(what(105, 68, 'soccer').game).toBe('soccer'));
  it('makes one court of several games', () => expect(what(32, 19, 'multi').game).toBe('multi'));
  it('leaves sand and skate parks alone', () => { expect(what(20, 10, 'beachvolleyball')).toBeUndefined(); expect(what(30, 20, 'skateboard')).toBeUndefined(); });
  it('changes nothing in other cities', () => expect(what(62, 30, 'soccer', false).game).toBe('soccer'));
});
describe('chains', () => {
  it('knows them by the beginning of the name', () => { expect(brandOf('Żabka')?.board).toBe('#1d7a3a'); expect(brandOf('Biedronka')?.big).toBe(true); expect(brandOf("McDonald's")?.big).toBe(true); });
  it('does not take a neighbour for one', () => { expect(brandOf('Bar Żabka u Zosi')).toBeNull(); expect(brandOf('Planeta')).toBeNull(); expect(brandOf('Ingrid')).toBeNull(); });
});
