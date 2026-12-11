import type { ViewStyle } from 'react-native';

export const shadows = {
    none: {
        boxShadow: 'none',
    },

    card: {
        boxShadow:
            '0px 4px 8px rgba(24, 43, 66, 0.16)',
    },

    elevated: {
        boxShadow:
            '0px 6px 16px rgba(24, 43, 66, 0.20)',
    },
} satisfies Record<string, ViewStyle>;