import { StyleSheet } from 'react-native';

import { colors } from './colors';
import { spacing, radius, layout } from './spacing';

export const formStyles = StyleSheet.create({
    container: {
        gap: spacing.sm,
    },

    control: {
        minHeight: layout.inputHeight,

        backgroundColor: colors.inputBackground,

        borderWidth: 1,
        borderColor: colors.inputBorder,
        borderRadius: radius.md,

        paddingHorizontal: spacing.md,
        paddingVertical: spacing.md,
    },

    focused: {
        borderColor: colors.primary,
        backgroundColor: colors.primaryMuted,
    },

    invalid: {
        borderColor: colors.danger,
    },

    disabled: {
        opacity: 0.5,
    },
});