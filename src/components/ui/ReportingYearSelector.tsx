import {
    View,
    Pressable,
    StyleSheet,
    useWindowDimensions,
} from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';

import { useLocalization } from '@/localization';

import {
    typography,
    colors,
    spacing,
    radius,
    layout,
} from '@/theme';

type ReportingYearSelectorProps = {
    year: number;
    onPreviousYear: () => void;
    onNextYear: () => void;
    canSelectPreviousYear: boolean;
    canSelectNextYear: boolean;
};

export function ReportingYearSelector({
                                          year,
                                          onPreviousYear,
                                          onNextYear,
                                          canSelectPreviousYear,
                                          canSelectNextYear,
                                      }: ReportingYearSelectorProps) {
    const { direction } = useLocalization();
    const { fontScale } = useWindowDimensions();
    const largeText = fontScale > 1.3;

    return (
        <View style={[styles.container, { direction }, largeText && styles.stacked]}>
            <View style={[styles.labelContainer, largeText && styles.stackedLabel]}>
                <AppIcon
                    name="calendar"
                    size={22}
                    color={colors.primary}
                />

                <AppText style={styles.label}>
                    Reporting year
                </AppText>
            </View>

            <View style={[styles.controls, largeText && { justifyContent: 'space-between' }]}>
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Previous reporting year"
                    accessibilityState={{
                        disabled: !canSelectPreviousYear,
                    }}
                    disabled={!canSelectPreviousYear}
                    onPress={onPreviousYear}
                    style={styles.button}
                >
                    {({ pressed }) => (
                        <View
                            style={[
                                styles.badge,
                                !canSelectPreviousYear &&
                                styles.disabledBadge,
                                pressed && styles.pressed,
                            ]}
                        >
                            <AppIcon
                                name="chevronBack"
                                size="sm"
                                color={
                                    canSelectPreviousYear
                                        ? colors.primary
                                        : colors.inputBorder
                                }
                            />
                        </View>
                    )}
                </Pressable>

                <AppText
                    style={styles.year}
                    accessible
                    accessibilityLabel={`Selected reporting year: ${year}`}
                    accessibilityLiveRegion="polite"
                >
                    {year}
                </AppText>

                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Next reporting year"
                    accessibilityState={{
                        disabled: !canSelectNextYear,
                    }}
                    disabled={!canSelectNextYear}
                    onPress={onNextYear}
                    style={styles.button}
                >
                    {({ pressed }) => (
                        <View
                            style={[
                                styles.badge,
                                !canSelectNextYear &&
                                styles.disabledBadge,
                                pressed && styles.pressed,
                            ]}
                        >
                            <AppIcon
                                name="chevronForward"
                                size="sm"
                                color={
                                    canSelectNextYear
                                        ? colors.primary
                                        : colors.inputBorder
                                }
                            />
                        </View>
                    )}
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.xs,
    },

    stacked: {
        flexDirection: 'column',
        alignItems: 'stretch',
    },

    stackedLabel: {
        flex: 0,
    },

    labelContainer: {
        flex: 1,
        minWidth: 0,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },

    label: {
        flexShrink: 1,
        ...typography.bodyMedium,
        includeFontPadding: false,
    },

    controls: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xxs,
    },

    button: {
        width: layout.minTouchTarget,
        minHeight: layout.minTouchTarget,
        alignItems: 'center',
        justifyContent: 'center',
    },

    badge: {
        width: 32,
        height: 36,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.primaryTrack,
        backgroundColor: colors.primaryMuted,
        alignItems: 'center',
        justifyContent: 'center',
    },

    disabledBadge: {
        backgroundColor: colors.inputBackground,
        borderColor: colors.divider,
    },

    year: {
        ...typography.cardTitle,
        fontVariant: ['tabular-nums'],
        includeFontPadding: false,
    },

    pressed: {
        opacity: 0.7,
    },
});