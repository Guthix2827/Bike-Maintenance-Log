import { colors } from './colors';

export type MaintenanceTone =
    | 'normal'
    | 'warning'
    | 'overdue';

export const maintenanceTones = {
    normal: {
        foreground: colors.primary,
        background: colors.primaryMuted,
        progress: colors.primary,
        track: colors.primaryTrack,
    },

    warning: {
        foreground: colors.warningText,
        background: colors.warningMuted,
        progress: colors.warning,
        track: colors.warningMuted,
    },

    overdue: {
        foreground: colors.danger,
        background: colors.dangerMuted,
        progress: colors.danger,
        track: colors.dangerMuted,
    },
} as const;