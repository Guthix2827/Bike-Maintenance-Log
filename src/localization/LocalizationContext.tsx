import {
    createContext,
    useContext,
    useMemo,
    type PropsWithChildren,
} from 'react';

import {
    defaultLocale,
    getLayoutDirection,
    type AppLocale,
    type LayoutDirection,
} from './locales';

type LocalizationContextValue = {
    locale: AppLocale;
    direction: LayoutDirection;
    isRTL: boolean;
};

type LocalizationProviderProps = PropsWithChildren<{
    locale?: AppLocale;
}>;

const LocalizationContext =
    createContext<LocalizationContextValue>({
        locale: defaultLocale,
        direction: 'ltr',
        isRTL: false,
    });

export function LocalizationProvider({
                                         locale = defaultLocale,
                                         children,
                                     }: LocalizationProviderProps) {
    const value = useMemo<LocalizationContextValue>(() => {
        const direction = getLayoutDirection(locale);

        return {
            locale,
            direction,
            isRTL: direction === 'rtl',
        };
    }, [locale]);

    return (
        <LocalizationContext.Provider value={value}>
            {children}
        </LocalizationContext.Provider>
    );
}

export function useLocalization() {
    return useContext(LocalizationContext);
}