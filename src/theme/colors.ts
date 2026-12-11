
/**
 * Approved light-theme color tokens.
 * Source of truth: docs/design/README.md
 */
export const colors = {
    // Backgrounds
    background: '#F4F7FB',
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    surfaceHighlight: '#EFF6FF',

    // Brand
    primary: '#2563EB',
    primaryDark: '#1D4ED8',
    primaryMuted: '#EFF6FF',
    primaryTrack: '#DBEAFE',
    accent: '#60A5FA',
    onPrimary: '#FFFFFF',

    // Typography
    text: '#182B42',
    textStrong: '#101828',
    textSecondary: '#64748B',
    textMuted: '#64748B',

    // Borders
    border: '#CBD5E1',
    divider: '#E8EEF5',
    dangerBorder: '#FECACA',
    controlMarker: '#94A3B8',

    // Form controls
    inputBackground: '#F8FAFC',
    inputBorder: '#CBD5E1',
    inputSegmentBackground: '#F1F5F9',
    selectedSegmentBorder: '#BFDBFE',

    // Modal backdrops
    modalBackdrop: 'rgba(0, 0, 0, 0.40)',
    confirmationBackdrop: 'rgba(24, 43, 66, 0.55)',

    // Semantic states
    success: '#15803D',
    warning: '#E5A33D',
    warningText: '#A16207',
    danger: '#DC2626',
    info: '#2563EB',

    // State backgrounds
    warningMuted: '#FFFBEB',
    dangerMuted: '#FEF2F2',

    // Utilities
    white: '#FFFFFF',
    black: '#000000',
    transparent: 'transparent',

    warningBorder: '#FDE68A',
    warningTextStrong: '#92400E',
} as const;
