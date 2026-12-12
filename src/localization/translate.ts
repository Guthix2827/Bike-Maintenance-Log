import { defaultLocale, type AppLocale } from './locales';
import { translations } from './translations';
import type { TranslationKey, TranslationParams } from './types';

export function translate(locale: AppLocale, key: TranslationKey, params?: TranslationParams): string {
    function lookup(dictionary: unknown): string | undefined {
        let value = dictionary;
        for (const part of key.split('.')) {
            if (!value || typeof value !== 'object' || !Object.prototype.hasOwnProperty.call(value, part)) {
                return undefined;
            }
            value = (value as Record<string, unknown>)[part];
        }
        return typeof value === 'string' ? value : undefined;
    }
    const template = lookup(translations[locale]) ?? lookup(translations[defaultLocale]) ?? key;
    return template.replace(/\{(\w+)}/g, (match, name: string) =>
        params?.[name] === undefined ? match : String(params[name]),
    );
}
