import { describe, expect, it } from 'vitest';
import { defaultLocale, locales, isAppLocale, getLayoutDirection, isRTL } from '@/localization/locales';
import { translate } from '@/localization/translate';
import { translations } from '@/localization/translations';
import type { AppLocale } from '@/localization/locales';
import type { TranslationKey } from '@/localization/types';

function flattenDictionary(dictionary: object, prefix = ''): Record<string, string> {
    const result: Record<string, string> = {};

    for (const [key, value] of Object.entries(dictionary)) {
        const path = prefix ? `${prefix}.${key}` : key;

        if (typeof value === 'string') {
            result[path] = value;
        } else if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
            Object.assign(result, flattenDictionary(value, path));
        } else {
            throw new Error(`Invalid translation value: ${path}`);
        }
    }

    return result;
}

function getPlaceholders(value: string): string[] {
    return [...new Set(Array.from(value.matchAll(/\{(\w+)}/g), match => match[1]))].sort();
}

const supportedLocales = Object.keys(locales) as AppLocale[];
const defaultDictionary = flattenDictionary(translations[defaultLocale]);
describe('Locale configuration', () => {
    it('uses English as the default locale', () => {
        expect(defaultLocale).toBe('en');
    });
    it.each(supportedLocales)('recognizes supported locale: %s', locale => {
        expect(isAppLocale(locale)).toBe(true);
    });
    it.each(['', 'invalid', 'EN', 'en-US', 'constructor', '__proto__', null, undefined, 123, {}])(
        'rejects unsupported locale: %s',
        value => {
            expect(isAppLocale(value)).toBe(false);
        },
    );
    it('uses left-to-right layout for English', () => {
        expect(getLayoutDirection('en')).toBe('ltr');
        expect(isRTL('en')).toBe(false);
    });
    it('uses right-to-left layout for Hebrew', () => {
        expect(getLayoutDirection('he')).toBe('rtl');
        expect(isRTL('he')).toBe(true);
    });
    it.each(supportedLocales)('provides display names for locale: %s', locale => {
        expect(locales[locale].name.trim()).not.toBe('');
        expect(locales[locale].nativeName.trim()).not.toBe('');
    });
    it('provides a dictionary for every supported locale', () => {
        expect(Object.keys(translations).sort()).toEqual([...supportedLocales].sort());
    });
});
describe('Translation dictionary consistency', () => {
    it.each(supportedLocales)('contains every required translation key: %s', locale => {
        const dictionary = flattenDictionary(translations[locale]);
        expect(Object.keys(dictionary).sort()).toEqual(Object.keys(defaultDictionary).sort());
    });
    it.each(supportedLocales)('contains no empty translations: %s', locale => {
        const dictionary = flattenDictionary(translations[locale]);

        for (const [key, value] of Object.entries(dictionary)) {
            expect(value.trim(), `Empty translation: ${locale}.${key}`).not.toBe('');
        }
    });
    it.each(supportedLocales)('preserves interpolation parameters: %s', locale => {
        const dictionary = flattenDictionary(translations[locale]);

        for (const [key, value] of Object.entries(defaultDictionary)) {
            expect(getPlaceholders(dictionary[key]), `Placeholder mismatch: ${locale}.${key}`).toEqual(
                getPlaceholders(value),
            );
        }
    });
    it.each(supportedLocales)('resolves every translation key: %s', locale => {
        const dictionary = flattenDictionary(translations[locale]);

        for (const [key, value] of Object.entries(dictionary)) {
            expect(translate(locale, key as TranslationKey)).toBe(value);
        }
    });
});
describe('translate', () => {
    it('returns an English translation', () => {
        expect(translate('en', 'components.front-brakes')).toBe('Front brakes');
    });
    it('returns the selected locale translation', () => {
        expect(translate('he', 'components.front-brakes')).toBe(translations.he.components['front-brakes']);
    });
    it('supports deeply nested translation keys', () => {
        const key = Object.keys(defaultDictionary).find(key => key.split('.').length >= 3);
        expect(key).toBeDefined();
        expect(translate('en', key as TranslationKey)).toBe(defaultDictionary[key!]);
    });
    it('interpolates string parameters', () => {
        expect(translate('en', 'dynamic.remaining', { distance: '250 km' })).toBe('250 km remaining');
    });
    it('interpolates numeric parameters', () => {
        expect(translate('en', 'dynamic.progress', { percent: 80 })).toBe('80% of maintenance interval');
    });
    it('supports zero as an interpolation parameter', () => {
        expect(translate('en', 'dynamic.progress', { percent: 0 })).toBe('0% of maintenance interval');
    });
    it('preserves unresolved placeholders', () => {
        expect(translate('en', 'dynamic.remaining')).toBe('{distance} remaining');
    });
    it('ignores unused interpolation parameters', () => {
        expect(translate('en', 'dynamic.remaining', { distance: '250 km', unused: 123 })).toBe('250 km remaining');
    });
    it('interpolates parameters in RTL translations', () => {
        expect(translate('he', 'dynamic.remaining', { distance: '250 km' })).toBe('נותרו 250 km');
    });
    it('falls back to the default dictionary for an unsupported locale', () => {
        expect(translate('invalid' as AppLocale, 'components.front-brakes')).toBe('Front brakes');
    });
    it('returns the key when no translation exists', () => {
        const key = 'missing.translation' as TranslationKey;
        expect(translate('en', key)).toBe(key);
    });
    it('does not return dictionary objects as translations', () => {
        const key = 'components' as TranslationKey;
        expect(translate('en', key)).toBe(key);
    });
    it.each(['constructor', '__proto__', 'components.toString'])('rejects inherited properties: %s', value => {
        const key = value as TranslationKey;
        expect(translate('en', key)).toBe(key);
    });
});
