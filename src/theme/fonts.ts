import {
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';

import {
    NotoSansHebrew_400Regular,
    NotoSansHebrew_500Medium,
    NotoSansHebrew_600SemiBold,
    NotoSansHebrew_700Bold,
} from '@expo-google-fonts/noto-sans-hebrew';

import {
    NotoSans_400Regular,
    NotoSans_500Medium,
    NotoSans_600SemiBold,
    NotoSans_700Bold,
} from '@expo-google-fonts/noto-sans';

import type { AppLocale } from '@/localization/locales';

export type FontWeight =
    | '400'
    | '500'
    | '600'
    | '700';

export const fontAssets = {
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,

    NotoSansHebrew_400Regular,
    NotoSansHebrew_500Medium,
    NotoSansHebrew_600SemiBold,
    NotoSansHebrew_700Bold,

    NotoSans_400Regular,
    NotoSans_500Medium,
    NotoSans_600SemiBold,
    NotoSans_700Bold,
};

export const fontFamilies = {
    en: {
        '400': 'PlusJakartaSans_400Regular',
        '500': 'PlusJakartaSans_500Medium',
        '600': 'PlusJakartaSans_600SemiBold',
        '700': 'PlusJakartaSans_700Bold',
    },

    he: {
        '400': 'NotoSansHebrew_400Regular',
        '500': 'NotoSansHebrew_500Medium',
        '600': 'NotoSansHebrew_600SemiBold',
        '700': 'NotoSansHebrew_700Bold',
    },

    currency: {
        '400': 'NotoSans_400Regular',
        '500': 'NotoSans_500Medium',
        '600': 'NotoSans_600SemiBold',
        '700': 'NotoSans_700Bold',
    },
} as const;

export function resolveFontWeight(
    weight?: string | number,
): FontWeight {
    switch (String(weight)) {
        case '500':
            return '500';

        case '600':
            return '600';

        case '700':
        case '800':
        case '900':
        case 'bold':
            return '700';

        default:
            return '400';
    }
}

export function getFontFamily(
    locale: AppLocale,
    weight: FontWeight = '400',
    currency = false,
): string {
    return fontFamilies[
        currency ? 'currency' : locale
        ][weight];
}