import { describe, expect, it } from 'vitest';
import { en } from './en';
import { ru } from './ru';
import { uz } from './uz';

// Same shape in every language: keys, and array lengths (a missing FAQ item would break the layout).
function shape(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(shape);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)]));
  return typeof v;
}

describe('i18n', () => {
  it('ru matches uz', () => expect(shape(ru)).toEqual(shape(uz)));
  it('en matches uz', () => expect(shape(en)).toEqual(shape(uz)));
});
