import { describe, expect, it } from 'vitest';
import { CTAS, EYEBROWS, FEATURES } from './cta';
import { PERSONALITIES } from './personalities';
import { ICONS } from '../components/icons';

describe('FeMate CTAs', () => {
  it('every personality has its own complete CTA in both languages', () => {
    expect(Object.keys(CTAS).sort()).toEqual(PERSONALITIES.map((p) => p.id).sort());
    for (const p of PERSONALITIES) {
      const c = CTAS[p.id];
      for (const l of [c.title, c.text, c.button, EYEBROWS[c.eyebrow]]) {
        expect(l.uz.trim(), p.id).not.toBe('');
        expect(l.en.trim(), p.id).not.toBe('');
        expect(l.uz, p.id).not.toBe(l.en);
      }
      expect(ICONS[c.icon], `${p.id} icon`).toBeTruthy();
      for (const f of c.features) expect(ICONS[FEATURES[f].icon], f).toBeTruthy();
    }
  });

  it('no two personalities share a heading, message or button', () => {
    for (const key of ['title', 'text', 'button'] as const)
      for (const l of ['uz', 'en'] as const) expect(new Set(Object.values(CTAS).map((c) => c[key][l])).size, `${key}.${l}`).toBe(PERSONALITIES.length);
  });

  it('never promises investing features FeMate does not have', () => {
    for (const c of Object.values(CTAS)) expect(c.text.en).not.toMatch(/\binvest(ment|ing)? (in|tools|portfolio)|stocks|crypto|automatic budget/i);
  });
});
