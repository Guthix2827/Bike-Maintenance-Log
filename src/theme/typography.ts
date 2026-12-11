
import type { TextStyle } from 'react-native';

export const typography = {
    display: {
        fontSize: 32,
        fontWeight: '700',
        lineHeight: 40,
        fontVariant: ['tabular-nums'],
    },

    h1: {
        fontSize: 24,
        fontWeight: '600',
        lineHeight: 32,
    },

    h2: {
        fontSize: 21,
        fontWeight: '600',
        lineHeight: 29,
    },

    h3: {
        fontSize: 18,
        fontWeight: '600',
        lineHeight: 26,
    },

    body: {
        fontSize: 14,
        fontWeight: '400',
        lineHeight: 22,
    },

    label: {
        fontSize: 14,
        fontWeight: '700',
        lineHeight: 20,
    },

    caption: {
        fontSize: 12,
        fontWeight: '400',
        lineHeight: 19,
    },

    metric: {
        fontSize: 28,
        fontWeight: '700',
        lineHeight: 36,
        fontVariant: ['tabular-nums'],
    },

    button: {
        fontSize: 16,
        fontWeight: '600',
        lineHeight: 24,
    },

    navigation: {
        fontSize: 10,
        fontWeight: '400',
        lineHeight: 14,
    },
} satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;
