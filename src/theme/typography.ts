import type { TextStyle } from 'react-native';

export const typography = {
    display: {
        fontSize: 32,
        fontWeight: '700',
        lineHeight: 40,
        fontVariant: ['tabular-nums'],
    },

    h1: {
        fontSize: 26,
        fontWeight: '700',
        lineHeight: 34,
    },

    h2: {
        fontSize: 20,
        fontWeight: '600',
        lineHeight: 28,
    },

    h3: {
        fontSize: 16,
        fontWeight: '600',
        lineHeight: 24,
    },

    body: {
        fontSize: 14,
        fontWeight: '400',
        lineHeight: 21,
    },

    label: {
        fontSize: 14,
        fontWeight: '500',
        lineHeight: 20,
    },

    caption: {
        fontSize: 12,
        fontWeight: '400',
        lineHeight: 18,
    },

    metric: {
        fontSize: 24,
        fontWeight: '700',
        lineHeight: 32,
        fontVariant: ['tabular-nums'],
    },
} satisfies Record<string, TextStyle>;