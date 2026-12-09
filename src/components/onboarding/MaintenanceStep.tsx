import {
    View,
    StyleSheet,
} from 'react-native';

import { AppText } from '@/components/ui/AppText';

import {
    MaintenanceIntervalForm,
} from '@/components/maintenance/MaintenanceIntervalForm';

import type {
    MaintenanceFormValues,
} from '@/types/maintenanceForm';

import {
    colors,
    spacing,
} from '@/theme';

type MaintenanceStepProps = {
    values: MaintenanceFormValues;

    onChange: (
        values: MaintenanceFormValues,
    ) => void;
};

export function MaintenanceStep({values, onChange}: MaintenanceStepProps) {
    return (
        <>
            <View style={styles.heading}>
                <AppText variant="h1">
                    Maintenance intervals
                </AppText>

                <AppText color={colors.textSecondary}>
                    Customize maintenance reminders
                    for your bicycle and riding conditions.
                    You can change these later in Settings.
                </AppText>
            </View>

            <MaintenanceIntervalForm
                values={values}
                onChange={onChange}
            />
        </>
    );
}

const styles = StyleSheet.create({
    heading: {
        gap: spacing.sm,
    },
});