export const CURRENCIES = {
    USD: 'US Dollar',
    EUR: 'Euro',
    GBP: 'British Pound',
    ILS: 'Israeli New Shekel',
    CAD: 'Canadian Dollar',
    AUD: 'Australian Dollar',
    NZD: 'New Zealand Dollar',
    CHF: 'Swiss Franc',
    JPY: 'Japanese Yen',
    CNY: 'Chinese Yuan',
    INR: 'Indian Rupee',
    KRW: 'South Korean Won',
    HKD: 'Hong Kong Dollar',
    SGD: 'Singapore Dollar',
    TWD: 'New Taiwan Dollar',
    THB: 'Thai Baht',
    PHP: 'Philippine Peso',
    IDR: 'Indonesian Rupiah',
    MYR: 'Malaysian Ringgit',
    VND: 'Vietnamese Dong',
    SEK: 'Swedish Krona',
    NOK: 'Norwegian Krone',
    DKK: 'Danish Krone',
    PLN: 'Polish Zloty',
    CZK: 'Czech Koruna',
    HUF: 'Hungarian Forint',
    RON: 'Romanian Leu',
    BGN: 'Bulgarian Lev',
    TRY: 'Turkish Lira',
    UAH: 'Ukrainian Hryvnia',
    BRL: 'Brazilian Real',
    MXN: 'Mexican Peso',
    ARS: 'Argentine Peso',
    CLP: 'Chilean Peso',
    COP: 'Colombian Peso',
    ZAR: 'South African Rand',
    AED: 'UAE Dirham',
    SAR: 'Saudi Riyal',
    EGP: 'Egyptian Pound',
    JOD: 'Jordanian Dinar',
    KWD: 'Kuwaiti Dinar',
    BHD: 'Bahraini Dinar',
    OMR: 'Omani Rial',
    QAR: 'Qatari Riyal',
} as const;

export type CurrencyCode = keyof typeof CURRENCIES;

export const CURRENCY_CODES =
    Object.keys(CURRENCIES) as CurrencyCode[];

export function isValidCurrencyCode(
    value: unknown,
): value is CurrencyCode {
    return (
        typeof value === 'string' &&
        Object.prototype.hasOwnProperty.call(
            CURRENCIES,
            value,
        )
    );
}