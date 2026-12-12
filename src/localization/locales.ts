export type AppLocale = 'en' | 'he';

export type LayoutDirection = 'ltr' | 'rtl';

type LocaleDefinition = { name: string; nativeName: string; direction: LayoutDirection };

export const defaultLocale: AppLocale = 'en';

export const locales = {
    en: { name: 'English', nativeName: 'English', direction: 'ltr' },
    he: { name: 'Hebrew', nativeName: 'עברית', direction: 'rtl' },
} as const satisfies Record<AppLocale, LocaleDefinition>;

export function isAppLocale(value: unknown): value is AppLocale {
    return typeof value === 'string' && Object.prototype.hasOwnProperty.call(locales, value);
}

export function getLayoutDirection(locale: AppLocale): LayoutDirection {
    return locales[locale].direction;
}

export function isRTL(locale: AppLocale): boolean {
    return getLayoutDirection(locale) === 'rtl';
}
