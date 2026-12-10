import { en } from './en';
import { ru } from './ru';
import { uz } from './uz';

export const LOCALES = ['uz', 'ru', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export type Dict = typeof uz;

const dicts: Record<Locale, Dict> = { uz, ru, en };

export const isLocale = (v: string): v is Locale => (LOCALES as readonly string[]).includes(v);
export const getDict = (l: Locale) => dicts[l];
export const LOCALE_LABEL: Record<Locale, string> = { uz: 'O‘zbek', ru: 'Русский', en: 'English' };
