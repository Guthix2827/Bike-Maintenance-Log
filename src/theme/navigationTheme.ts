
import { DefaultTheme } from 'expo-router';

import { colors } from './colors';

export const navigationTheme = {
    ...DefaultTheme,

    colors: {
        ...DefaultTheme.colors,

        primary: colors.primary,
        background: colors.background,
        card: colors.surface,
        text: colors.text,
        border: colors.divider,
        notification: colors.danger,
    },
};
