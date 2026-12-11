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

import { spacing, typography, colors } from '@/theme';

type MaintenanceStepProps = {
    values: MaintenanceFormValues;
    onChange: (values: MaintenanceFormValues) => void;
};

export function MaintenanceStep({
                                    values,
                                    onChange,
                                }: MaintenanceStepProps) {
    return (
        <>
            <View style={styles.heading}>
                <AppText
                    variant="h1"
                    accessibilityRole="header"
                    color={colors.textStrong}
                    style={styles.title}
                >
                    Maintenance intervals
                </AppText>

                <AppText
                    color={colors.textSecondary}
                    style={styles.description}
                >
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
        gap: spacing.smPlus,
        paddingTop: spacing.xsPlus,
    },

    title: {
        ...typography.onboardingTitle,
        letterSpacing: -0.7,
        includeFontPadding: false,
    },

    description: {
        fontSize: typography.bodySmall.fontSize,
        lineHeight: typography.bodySmall.lineHeight,
        includeFontPadding: false,
    },
});