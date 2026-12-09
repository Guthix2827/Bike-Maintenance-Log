import { useState } from 'react';

import {
    View,
    StyleSheet,
    Pressable,
    Alert,
} from 'react-native';

import { useRouter } from 'expo-router';

import {
    ArrowLeft,
    RotateCcw,
    Info,
} from 'lucide-react-native';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppButton } from '@/components/ui/AppButton';
import { FormField } from '@/components/ui/FormField';

import { useSettings } from '@/context/SettingsContext';

import {
    getDefaultMaintenanceSettings,
    isValidMaintenanceSettings,
    type MaintenanceSettings,
} from '@/types/settings';

import type {
    MaintenanceComponentId,
} from '@/config/maintenance';

import { colors, spacing } from '@/theme';

const componentFields: {
    id: MaintenanceComponentId;
    label: string;
}[] = [
    {
        id: 'front-brakes',
        label: 'Front brakes',
    },
    {
        id: 'rear-brakes',
        label: 'Rear brakes',
    },
    {
        id: 'front-wheel',
        label: 'Front wheel',
    },
    {
        id: 'rear-wheel',
        label: 'Rear wheel',
    },
    {
        id: 'motor',
        label: 'Motor',
    },
];

type MaintenanceFormValues = {
    reminderIntervals: Record<
        MaintenanceComponentId,
        string
    >;

    warningPercent: string;
};

function toFormValues(
    settings: MaintenanceSettings,
): MaintenanceFormValues {
    return {
        reminderIntervals: {
            'front-brakes': String(
                settings.reminderIntervals['front-brakes'],
            ),

            'rear-brakes': String(
                settings.reminderIntervals['rear-brakes'],
            ),

            'front-wheel': String(
                settings.reminderIntervals['front-wheel'],
            ),

            'rear-wheel': String(
                settings.reminderIntervals['rear-wheel'],
            ),

            motor: String(
                settings.reminderIntervals.motor,
            ),
        },

        warningPercent: String(
            settings.warningPercent,
        ),
    };
}

function parseNumber(value: string): number {
    const normalized = value.trim().replace(',', '.');

    if (!/^\d+(\.\d+)?$/.test(normalized)) {
        return NaN;
    }

    return Number(normalized);
}

export default function MaintenanceSettingsScreen() {
    const router = useRouter();

    const {
        settings,
        updateMaintenanceSettings,
    } = useSettings();

    const [values, setValues] = useState(
        () => toFormValues(settings.maintenance),
    );

    const updateInterval = (
        id: MaintenanceComponentId,
        value: string,
    ) => {
        setValues((previous) => ({
            ...previous,

            reminderIntervals: {
                ...previous.reminderIntervals,
                [id]: value,
            },
        }));
    };

    const updateWarningPercent = (value: string) => {
        setValues((previous) => ({
            ...previous,
            warningPercent: value,
        }));
    };

    const parsedSettings: MaintenanceSettings = {
        reminderIntervals: {
            'front-brakes': parseNumber(
                values.reminderIntervals['front-brakes'],
            ),

            'rear-brakes': parseNumber(
                values.reminderIntervals['rear-brakes'],
            ),

            'front-wheel': parseNumber(
                values.reminderIntervals['front-wheel'],
            ),

            'rear-wheel': parseNumber(
                values.reminderIntervals['rear-wheel'],
            ),

            motor: parseNumber(
                values.reminderIntervals.motor,
            ),
        },

        warningPercent: parseNumber(
            values.warningPercent,
        ),
    };

    const valid =
        isValidMaintenanceSettings(parsedSettings);

    const hasChanges =
        componentFields.some(
            ({ id }) =>
                parsedSettings.reminderIntervals[id] !==
                settings.maintenance.reminderIntervals[id],
        ) ||
        parsedSettings.warningPercent !==
        settings.maintenance.warningPercent;

    const restoreDefaults = () => {
        setValues(
            toFormValues(
                getDefaultMaintenanceSettings(),
            ),
        );
    };

    const saveChanges = () => {
        if (!valid || !hasChanges) {
            return;
        }

        const saved =
            updateMaintenanceSettings(parsedSettings);

        if (!saved) {
            Alert.alert(
                'Unable to save',
                'Please check the maintenance settings.',
            );

            return;
        }

        router.back();
    };

    const warningValid =
        Number.isFinite(parsedSettings.warningPercent) &&
        parsedSettings.warningPercent > 0 &&
        parsedSettings.warningPercent < 100;

    return (
        <Screen
            footer={
                <AppButton
                    title="Save changes"
                    onPress={saveChanges}
                    disabled={!valid || !hasChanges}
                />
            }
        >
            {/* Header */}
            <View style={styles.header}>
                <Pressable
                    style={styles.iconButton}
                    onPress={() => router.back()}
                    accessibilityRole="button"
                    accessibilityLabel="Go back"
                >
                    <ArrowLeft
                        size={24}
                        color={colors.text}
                    />
                </Pressable>

                <AppText
                    variant="h1"
                    style={styles.flex}
                >
                    Maintenance intervals
                </AppText>
            </View>

            <AppText color={colors.textSecondary}>
                Customize reminders based on your
                components and riding conditions.
            </AppText>

            {/* Component intervals */}
            <View style={styles.section}>
                <AppText variant="h3">
                    Component intervals
                </AppText>

                <Card style={styles.card}>
                    {componentFields.map(({ id, label }) => {
                        const interval =
                            parsedSettings.reminderIntervals[id];

                        const intervalValid =
                            Number.isFinite(interval) &&
                            interval > 0;

                        return (
                            <FormField
                                key={id}
                                label={`${label} (km)`}
                                value={
                                    values.reminderIntervals[id]
                                }
                                onChangeText={(value) =>
                                    updateInterval(id, value)
                                }
                                keyboardType="decimal-pad"
                                error={
                                    !intervalValid
                                        ? 'Enter a distance greater than zero.'
                                        : undefined
                                }
                            />
                        );
                    })}
                </Card>
            </View>

            {/* Warning threshold */}
            <View style={styles.section}>
                <AppText variant="h3">
                    Warning threshold
                </AppText>

                <Card style={styles.card}>
                    <FormField
                        label="Warning percentage (%)"
                        value={values.warningPercent}
                        onChangeText={updateWarningPercent}
                        keyboardType="decimal-pad"
                        hint="When to display a yellow maintenance reminder."
                        error={
                            !warningValid
                                ? 'Enter a percentage between 0 and 100, exclusive.'
                                : undefined
                        }
                    />
                </Card>
            </View>

            {/* Restore defaults */}
            <AppButton
                title="Restore defaults"
                icon={RotateCcw}
                variant="secondary"
                onPress={restoreDefaults}
            />

            {/* Information */}
            <Card style={styles.notice}>
                <Info
                    size={20}
                    color={colors.textSecondary}
                />

                <AppText
                    color={colors.textSecondary}
                    style={styles.flex}
                >
                    Changing maintenance intervals
                    recalculates reminders without
                    modifying component installation
                    records or bicycle mileage.
                </AppText>
            </Card>
        </Screen>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },

    iconButton: {
        width: 36,
        height: 48,
        alignItems: 'flex-start',
        justifyContent: 'center',
    },

    flex: {
        flex: 1,
    },

    section: {
        gap: spacing.md,
    },

    card: {
        gap: spacing.lg,
    },

    notice: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: spacing.md,
    },
});