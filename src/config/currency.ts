export const currencyConfig = {
    symbol:
        process.env.EXPO_PUBLIC_CURRENCY_SYMBOL || '$',
    code:
        process.env.EXPO_PUBLIC_CURRENCY_CODE || 'USD',
    locale: 'en-US',
    decimalPlaces: 2,
} as const;