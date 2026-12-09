import {
    CURRENCIES,
    isValidCurrencyCode,
    type CurrencyCode,
} from '@/constants/currencies';

export type CurrencyConfig = {
    code: CurrencyCode;
    symbol: string;
    name: string;
    locale: string;
    decimalPlaces: number;
};

const locale = 'en-US';

export function getCurrencyConfig(
    code: CurrencyCode,
): CurrencyConfig {
    const formatter = new Intl.NumberFormat(
        locale,
        {
            style: 'currency',
            currency: code,
        },
    );

    const symbol =
        formatter.formatToParts(0).find(
            (part) => part.type === 'currency',
        )?.value ?? code;

    return {
        code,

        symbol,

        name: CURRENCIES[code],

        locale,

        decimalPlaces:
            formatter.resolvedOptions()
                .maximumFractionDigits ?? 2,
    };
}

const configuredCurrency =
    process.env.EXPO_PUBLIC_CURRENCY_CODE
        ?.trim()
        .toUpperCase();

export const defaultCurrencyCode: CurrencyCode =
    isValidCurrencyCode(configuredCurrency)
        ? configuredCurrency
        : 'USD';