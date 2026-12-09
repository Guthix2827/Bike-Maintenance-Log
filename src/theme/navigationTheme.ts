import { DarkTheme } from 'expo-router';

import { colors } from '@/theme';

export const navigationTheme = {
    ...DarkTheme,

    colors: {
        ...DarkTheme.colors,

        primary: colors.primary,
        background: colors.background,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
        notification: colors.danger,
    },
};