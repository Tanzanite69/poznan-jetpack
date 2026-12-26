import { expect, it } from 'vitest';
import file from '../src/assets/folk/people.bin?url&inline';
import { type Piece, unpack } from '../src/scene/pack';
import { Body, CLIPS, HEAD, LIMB, type V } from '../src/scene/poses';

it('keeps weight on the hips and support points still through the breathing cycle', async () => {
  const { head, view } = await unpack<{ people: { joints: Piece }[] }>(file);
  for (const p of head.people) {
    const b = new Body(Float32Array.from(view(Int16Array, p.joints), v => v / 8192)), l = LIMB[0];
    const m = { k: b.at(l.thigh)[1] / .93, ankle: b.at(l.foot)[1], foot: [b.at(l.foot), b.at(LIMB[1].foot)] as [V, V], walk: () => b, stand: () => b };
    for (const name of ['crossLegged', 'lawnTalk', 'lawnPhone', 'lawnCup', 'kneesUp', 'leanBack', 'lieBack', 'step', 'ledge'] as const) {
      const clip = CLIPS[name];
      clip.make(b, 0, m);
      const foot = b.at(l.foot);
      for (const t of [.25, .5, .75]) {
        clip.make(b, t, m);
        expect(b.at(l.thigh)[1]).toBeLessThan(.16);
        if (name === 'ledge') expect(b.at(l.foot)[1]).toBeLessThan(-.2);
        else expect(b.at(l.foot)).toEqual(foot);
        if (name === 'step' || name === 'kneesUp') expect(foot[1]).toBeCloseTo(m.ankle - (name === 'step' ? 1 / 6 : 0));
        if (name === 'leanBack') expect(b.at(l.hand)[1]).toBeLessThan(.08);
        if (name === 'lieBack') expect(b.at(HEAD)[1]).toBeLessThan(.23);
      }
    }
  }
});
