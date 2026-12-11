import { describe, expect, it } from 'vitest';
import { QUESTIONS, SLIDER } from './questions';
import { PERSONALITIES } from './personalities';
import { classify, evidence, insights, type Answers } from './scoring';

// Every combination of the nine choice questions, at a low, middle and high monthly amount.
function* everyAnswer(): Generator<Answers> {
  const sizes = QUESTIONS.slice(1).map((q) => q.options.length);
  const pick = sizes.map(() => 0);
  for (const amount of [SLIDER.min, SLIDER.initial, SLIDER.max]) {
    pick.fill(0);
    while (true) {
      yield [amount, ...pick];
      let i = 0;
      while (i < pick.length && ++pick[i] === sizes[i]) pick[i++] = 0;
      if (i === pick.length) break;
    }
  }
}

describe('classification', () => {
  it('reaches all 20 personalities, keeps scores in range and never pairs a type with itself', () => {
    const counts = new Map<string, number>();
    let total = 0;
    for (const a of everyAnswer()) {
      const r = classify(a);
      total++;
      counts.set(r.primary.id, (counts.get(r.primary.id) ?? 0) + 1);
      if (r.secondary.id === r.primary.id) throw new Error('secondary = primary');
      for (const v of Object.values(r.scores)) if (v < 0 || v > 100) throw new Error(`score ${v}`);
    }
    const share = Object.fromEntries(PERSONALITIES.map((p) => [p.id, +(((counts.get(p.id) ?? 0) / total) * 100).toFixed(2)]));
    console.log(share);
    for (const p of PERSONALITIES) expect(counts.get(p.id) ?? 0, p.id).toBeGreaterThan(0);
  }, 120_000);

  const at = (...picks: number[]): Answers => [SLIDER.initial, ...picks];

  it('a consistent saver is a saver', () => {
    // save leftovers, ignore, transport, general plan, save most, money left, build savings, rarely, roughly
    expect(classify(at(0, 2, 1, 1, 0, 0, 0, 4, 1)).primary.group).toBe('savers');
  });

  it('buy-now plus running out is never a saver', () => {
    const r = classify(at(3, 0, 2, 3, 1, 3, 2, 1, 3));
    expect(['savers', 'planners']).not.toContain(r.primary.group);
  });

  it('a high monthly amount alone does not make a big spender', () => {
    const saver = at(0, 2, 1, 0, 0, 0, 0, 4, 0);
    expect(classify([SLIDER.max, ...saver.slice(1)]).primary.group).not.toBe('spenders');
  });

  it('explains with the person’s own answers and gives three tips', () => {
    const a = at(3, 0, 0, 3, 1, 3, 4, 0, 3);
    const r = classify(a);
    expect(evidence(a, r.primary).length).toBeGreaterThan(0);
    expect(insights(r.scores, r.primary).tips).toHaveLength(3);
  });
});
