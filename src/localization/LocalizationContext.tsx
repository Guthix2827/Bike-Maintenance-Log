import { createContext, useContext, useMemo, type PropsWithChildren } from 'react';
import { defaultLocale, getLayoutDirection, type AppLocale, type LayoutDirection } from './locales';
import { translate } from './translate';
import type { TranslateFunction } from './types';

type LocalizationContextValue = { locale: AppLocale; direction: LayoutDirection; isRTL: boolean; t: TranslateFunction };

type LocalizationProviderProps = PropsWithChildren<{ locale?: AppLocale }>;

const defaultDirection = getLayoutDirection(defaultLocale);
const LocalizationContext = createContext<LocalizationContextValue>({
    locale: defaultLocale,
    direction: defaultDirection,
    isRTL: defaultDirection === 'rtl',
    t: (key, params) => translate(defaultLocale, key, params),
});
export function LocalizationProvider({ locale = defaultLocale, children }: LocalizationProviderProps) {
    const value = useMemo<LocalizationContextValue>(() => {
        const direction = getLayoutDirection(locale);

        return { locale, direction, isRTL: direction === 'rtl', t: (key, params) => translate(locale, key, params) };
    }, [locale]);

    return <LocalizationContext.Provider value={value}>{children}</LocalizationContext.Provider>;
}

export function useLocalization() {
    return useContext(LocalizationContext);
}
