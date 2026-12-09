import { useState } from 'react';

import {
    View,
    StyleSheet,
    Pressable,
    Alert,
} from 'react-native';

import { useRouter } from 'expo-router';

import { ArrowLeft } from 'lucide-react-native';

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
                    onPress={saveChanges}
                    disabled={
                        !valid ||
                        !hasChanges ||
                        isSaving
                    }
                />
            }
        >
            <View style={styles.header}>
                <Pressable
                    style={styles.iconButton}
                    onPress={() => router.back()}
                    disabled={isSaving}
                    accessibilityRole="button"
                    accessibilityLabel="Go back"
                    hitSlop={6}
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

            <MaintenanceIntervalForm
                values={values}
                onChange={setValues}
            />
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
});