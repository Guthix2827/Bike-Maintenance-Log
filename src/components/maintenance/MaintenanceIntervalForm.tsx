import {
    View,
    StyleSheet,
} from 'react-native';

import {
    RotateCcw,
    Info,
} from 'lucide-react-native';

import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppButton } from '@/components/ui/AppButton';
import { FormField } from '@/components/ui/FormField';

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

import {
    colors,
    spacing,
} from '@/theme';

type MaintenanceIntervalFormProps = {
    values: MaintenanceFormValues;

    onChange: (
        values: MaintenanceFormValues,
    ) => void;
};

export function MaintenanceIntervalForm({
                                            values,
                                            onChange,
                                        }: MaintenanceIntervalFormProps) {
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

    const warningValid =
        Number.isFinite(
            parsedSettings.warningPercent,
        ) &&
        parsedSettings.warningPercent > 0 &&
        parsedSettings.warningPercent < 100;

    return (
        <>
            <View style={styles.section}>
                <AppText variant="h3">
                    Component intervals
                </AppText>

                <Card style={styles.card}>
                    {MAINTENANCE_COMPONENT_FIELDS.map(
                        ({ id, label }) => {
                            const interval =
                                parsedSettings
                                    .reminderIntervals[id];

                            const intervalValid =
                                Number.isFinite(interval) &&
                                interval > 0;

                            return (
                                <FormField
                                    key={id}
                                    label={`${label} (km)`}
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
                                    keyboardType="decimal-pad"
                                    error={
                                        !intervalValid
                                            ? 'Enter a distance greater than zero.'
                                            : undefined
                                    }
                                />
                            );
                        },
                    )}
                </Card>
            </View>

            <View style={styles.section}>
                <AppText variant="h3">
                    Warning threshold
                </AppText>

                <Card style={styles.card}>
                    <FormField
                        label="Warning percentage (%)"
                        value={values.warningPercent}
                        onChangeText={
                            updateWarningPercent
                        }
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

            <AppButton
                title="Restore defaults"
                icon={RotateCcw}
                variant="secondary"
                onPress={restoreDefaults}
            />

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
        </>
    );
}

const styles = StyleSheet.create({
    section: {
        gap: spacing.md,
    },

    card: {
        gap: spacing.lg,
    },

    flex: {
        flex: 1,
    },

    notice: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: spacing.md,
    },
});