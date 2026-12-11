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

    dialog: {
        boxShadow:
            '0px 8px 24px rgba(0, 0, 0, 0.13)',
    },

    sliderThumb: {
        boxShadow:
            '0px 2px 6px rgba(37, 99, 235, 0.33)',
    },

    subtle: {
        boxShadow:
            '0px 2px 4px rgba(24, 43, 66, 0.08)',
    },

    progressMarker: {
        boxShadow:
            '0px 2px 5px rgba(24, 43, 66, 0.20)',
    },
} satisfies Record<string, ViewStyle>;