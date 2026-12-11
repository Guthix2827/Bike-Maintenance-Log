import { Fragment } from 'react';

import {
    View,
    Pressable,
    StyleSheet,
    useWindowDimensions,
} from 'react-native';

import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';
import { Divider } from '@/components/ui/Divider';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { SectionHeader } from '@/components/ui/SectionHeader';

import {
    NumericUnitField,
} from '@/components/ui/NumericUnitField';

import type {
    IconName,
} from '@/components/ui/iconRegistry';

import {
    getDefaultMaintenanceSettings,
} from '@/types/settings';

import {
    MAINTENANCE_COMPONENT_FIELDS,
    toMaintenanceFormValues,
    parseMaintenanceFormValues,
    type MaintenanceFormValues,
} from '@/types/maintenanceForm';

import type {
    MaintenanceComponentId,
} from '@/config/maintenance';

import { useLocalization } from '@/localization';

import {
    layout,
    typography,
    colors,
    spacing,
    radius,
} from '@/theme';

const componentIcons: Record<
    MaintenanceComponentId,
    IconName
> = {
    'front-brakes': 'brake',
    'rear-brakes': 'brake',
    'front-wheel': 'wheel',
    'rear-wheel': 'wheel',
    motor: 'motor',
};

type MaintenanceIntervalFormProps = {
    values: MaintenanceFormValues;

    onChange: (
        values: MaintenanceFormValues,
    ) => void;

    disabled?: boolean;
};

export function MaintenanceIntervalForm({
                                            values,
                                            onChange,
                                            disabled = false,
                                        }: MaintenanceIntervalFormProps) {
    const { direction } = useLocalization();
    const { fontScale } = useWindowDimensions();
    const largeText = fontScale > 1.3;

    const parsedSettings =
        parseMaintenanceFormValues(values);

    const updateInterval = (
        id: MaintenanceComponentId,
        value: string,
    ) => {
        onChange({
            ...values,

            reminderIntervals: {
                ...values.reminderIntervals,
                [id]: value,
            },
        });
    };

    const updateWarningPercent = (
        value: string,
    ) => {
        onChange({
            ...values,
            warningPercent: value,
        });
    };

    const restoreDefaults = () => {
        onChange(
            toMaintenanceFormValues(
                getDefaultMaintenanceSettings(),
            ),
        );
    };

    const warningPercent =
        parsedSettings.warningPercent;

    const warningValid =
        Number.isFinite(warningPercent) &&
        warningPercent > 0 &&
        warningPercent < 100;

    const warningProgress =
        Number.isFinite(warningPercent)
            ? Math.max(
                0,
                Math.min(100, warningPercent),
            )
            : 0;

    return (
        <>
            {/* Component intervals */}

            <View style={styles.section}>
                <SectionHeader
                    title="Component intervals"
                />

                <Card style={styles.componentCard}>
                    {MAINTENANCE_COMPONENT_FIELDS.map(
                        ({ id, label }, index) => {
                            const interval =
                                parsedSettings
                                    .reminderIntervals[id];

                            const intervalValid =
                                Number.isFinite(interval) &&
                                interval > 0;

                            return (
                                <Fragment key={id}>
                                    {index > 0 && <Divider />}

                                    <View
                                        style={
                                            styles.componentItem
                                        }
                                    >
                                        <View
                                            style={[
                                                styles.row,
                                                largeText && styles.wrappedRow,
                                                { direction },
                                            ]}
                                        >
                                            <View
                                                style={
                                                    styles.iconContainer
                                                }
                                            >
                                                <AppIcon
                                                    name={
                                                        componentIcons[id]
                                                    }
                                                    size={30}
                                                    color={colors.primary}
                                                />
                                            </View>

                                            <AppText
                                                style={styles.label}
                                            >
                                                {label}
                                            </AppText>

                                            <NumericUnitField
                                                value={
                                                    values
                                                        .reminderIntervals[id]
                                                }
                                                onChangeText={(value) =>
                                                    updateInterval(
                                                        id,
                                                        value,
                                                    )
                                                }
                                                unit="km"
                                                accessibilityLabel={
                                                    `${label} interval in kilometers`
                                                }
                                                editable={!disabled}
                                                invalid={!intervalValid}
                                            />
                                        </View>

                                        {!intervalValid && (
                                            <AppText
                                                color={colors.danger}
                                                style={styles.error}
                                            >
                                                Enter a distance
                                                greater than zero.
                                            </AppText>
                                        )}
                                    </View>
                                </Fragment>
                            );
                        },
                    )}
                </Card>
            </View>

            {/* Warning threshold */}

            <View style={styles.section}>
                <SectionHeader
                    title="Warning threshold"
                />

                <Card style={styles.warningCard}>
                    <View
                        style={[
                            styles.row,
                            largeText && styles.wrappedRow,
                            { direction },
                        ]}
                    >
                        <View
                            style={styles.iconContainer}
                        >
                            <AppIcon
                                name="error"
                                size={30}
                                color={colors.primary}
                            />
                        </View>

                        <AppText style={styles.label}>
                            Warning percentage
                        </AppText>

                        <NumericUnitField
                            value={values.warningPercent}
                            onChangeText={
                                updateWarningPercent
                            }
                            unit="%"
                            width={82}
                            accessibilityLabel="Warning percentage"
                            editable={!disabled}
                            invalid={!warningValid}
                        />
                    </View>

                    <AppText
                        color={colors.textSecondary}
                        style={styles.supportingText}
                    >
                        When to display a yellow
                        maintenance reminder.
                    </AppText>

                    <View style={styles.progressContainer}>
                        <ProgressBar
                            progress={warningProgress}
                            color={colors.warning}
                            height={7}
                        />

                        <View
                            style={[
                                styles.progressLabels,
                                { direction },
                            ]}
                        >
                            <AppText
                                color={colors.textSecondary}
                                style={styles.progressLabel}
                            >
                                0%
                            </AppText>

                            <AppText
                                color={colors.textSecondary}
                                style={styles.progressLabel}
                            >
                                100%
                            </AppText>
                        </View>
                    </View>

                    {!warningValid && (
                        <AppText
                            color={colors.danger}
                            style={styles.error}
                        >
                            Enter a percentage between
                            0 and 100, exclusive.
                        </AppText>
                    )}
                </Card>
            </View>

            {/* Restore defaults */}

            <Pressable
                accessibilityRole="button"
                accessibilityLabel="Restore defaults"
                accessibilityState={{
                    disabled,
                }}
                disabled={disabled}
                onPress={restoreDefaults}
                style={({ pressed }) => [
                    styles.restoreButton,
                    { direction },
                    pressed && styles.pressed,
                    disabled && styles.disabled,
                ]}
            >
                <AppIcon
                    name="restore"
                    size={22}
                    color={colors.primary}
                />

                <AppText
                    color={colors.primary}
                    style={styles.restoreLabel}
                >
                    Restore defaults
                </AppText>
            </Pressable>

            {/* Information notice */}

            <View
                style={[
                    styles.notice,
                    { direction },
                ]}
            >
                <AppIcon
                    name="info"
                    size={24}
                    color={colors.textSecondary}
                />

                <AppText
                    color={colors.textSecondary}
                    style={styles.noticeText}
                >
                    Changing maintenance intervals
                    recalculates reminders without
                    modifying component installation
                    records or bicycle mileage.
                </AppText>
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    section: {
        gap: spacing.md,
    },

    componentCard: {
        paddingVertical: 0,
        gap: 0,
    },

    componentItem: {
        paddingVertical: spacing.md,
        gap: spacing.sm,
    },

    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.smPlus,
    },

    wrappedRow: {
        flexWrap: 'wrap',
    },

    iconContainer: {
        width: 44,
        height: 44,
        flexShrink: 0,

        backgroundColor: colors.primaryMuted,
        borderRadius: radius.md,

        alignItems: 'center',
        justifyContent: 'center',
    },

    label: {
        flex: 1,
        minWidth: 0,

        ...typography.bodyMedium,
        includeFontPadding: false,
    },

    warningCard: {
        gap: spacing.mdPlus,
    },

    supportingText: {
        fontSize: typography.captionCompact.fontSize,
        lineHeight: typography.captionCompact.lineHeight,
        includeFontPadding: false,
    },

    progressContainer: {
        gap: spacing.xsPlus,
    },

    progressLabels: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },

    progressLabel: {
        fontSize: 10,
        lineHeight: 14,
        includeFontPadding: false,
    },

    restoreButton: {
        minHeight: layout.minTouchTarget,

        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sm,

        backgroundColor: colors.primaryMuted,
        borderWidth: 1,
        borderColor: colors.primaryTrack,
        borderRadius: radius.md,
    },

    restoreLabel: {
        ...typography.bodyMedium,
        includeFontPadding: false,
    },

    notice: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: spacing.smPlus,
        paddingHorizontal: spacing.xs,
    },

    noticeText: {
        flex: 1,
        fontSize: typography.captionCompact.fontSize,
        lineHeight: typography.captionCompact.lineHeight,
        includeFontPadding: false,
    },

    error: {
        fontSize: typography.captionCompact.fontSize,
        lineHeight: typography.captionCompact.lineHeight,
        includeFontPadding: false,
    },

    pressed: {
        opacity: 0.7,
    },

    disabled: {
        opacity: 0.6,
    },
});