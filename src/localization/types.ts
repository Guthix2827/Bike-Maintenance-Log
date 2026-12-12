import type { en } from './translations/en';

type TranslationStructure<T> = { [K in keyof T]: T[K] extends string ? string : TranslationStructure<T[K]> };

type TranslationPaths<T> = {
    [K in keyof T & string]: T[K] extends string ? K : `${K}.${TranslationPaths<T[K]>}`;
}[keyof T & string];

export type TranslationDictionary = TranslationStructure<typeof en>;

export type TranslationKey = TranslationPaths<typeof en>;

export type TranslationParams = Record<string, string | number>;

export type TranslateFunction = (key: TranslationKey, params?: TranslationParams) => string;
