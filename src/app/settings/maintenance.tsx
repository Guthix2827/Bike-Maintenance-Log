import { useState } from 'react';

import {
    StyleSheet,
    Alert,
} from 'react-native';

import { useRouter } from 'expo-router';

import { Screen } from '@/components/ui/Screen';
import { AppText } from '@/components/ui/AppText';
import { AppButton } from '@/components/ui/AppButton';

import {
    MaintenanceIntervalForm,
} from '@/components/maintenance/MaintenanceIntervalForm';

import { useSettings } from '@/context/SettingsContext';

import {
    isValidMaintenanceSettings,
} from '@/types/settings';

import {
    toMaintenanceFormValues,
    parseMaintenanceFormValues,
    areMaintenanceSettingsEqual,
} from '@/types/maintenanceForm';

import {
    colors,
    spacing,
} from '@/theme';
import {ScreenHeader} from "@/components/ui/ScreenHeader";

export default function MaintenanceSettingsScreen() {
    const router = useRouter();

    const {
        settings,
        updateMaintenanceSettings,
        isSaving,
    } = useSettings();

    const [values, setValues] = useState(
        () => toMaintenanceFormValues(
            settings.maintenance,
        ),
    );

    const parsedSettings =
        parseMaintenanceFormValues(values);

    const valid =
        isValidMaintenanceSettings(
            parsedSettings,
        );

    const hasChanges =
        !areMaintenanceSettingsEqual(
            parsedSettings,
            settings.maintenance,
        );

    const saveChanges = async () => {
        if (
            !valid ||
            !hasChanges ||
            isSaving
        ) {
            return;
        }

        const saved =
            await updateMaintenanceSettings(
                parsedSettings,
            );

        if (!saved) {
            Alert.alert(
                'Unable to save',
                'Your maintenance settings could not be saved. Please try again.',
            );

            return;
        }

        router.back();
    };

    return (
        <Screen
            footer={
                <AppButton
                    title={
                        isSaving
                            ? 'Saving...'
                            : 'Save changes'
                    }
                    icon="check"
                    loading={isSaving}
                    onPress={saveChanges}
                    disabled={
                        !valid ||
                        !hasChanges ||
                        isSaving
                    }
                />
            }
        >
            <ScreenHeader
                title="Maintenance intervals"
                variant="secondary"
                onBack={() => {
                    if (!isSaving) {
                        router.back();
                    }
                }}
            />

            <AppText
                color={colors.textSecondary}
                style={styles.description}
            >
                Customize reminders based on your
                components and riding conditions.
            </AppText>

            <MaintenanceIntervalForm
                values={values}
                onChange={setValues}
                disabled={isSaving}
            />
        </Screen>
    );
}

const styles = StyleSheet.create({
    description: {
        fontSize: 13,
        lineHeight: 20,
        includeFontPadding: false,
    },
});