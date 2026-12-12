import type { AppLocale } from '../locales';
import type { TranslationDictionary } from '../types';
import { en } from './en';
import { he } from './he';

export const translations = { en, he } satisfies Record<AppLocale, TranslationDictionary>;
