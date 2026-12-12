import { useLocalization as useUiLocalization } from '@/localization';
import { useState } from 'react';
import { StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { AppText } from '@/components/ui/AppText';
import { AppButton } from '@/components/ui/AppButton';
import { MaintenanceIntervalForm } from '@/components/maintenance/MaintenanceIntervalForm';
import { useSettings } from '@/context/SettingsContext';
import { isValidMaintenanceSettings } from '@/types/settings';
import {
    toMaintenanceFormValues,
    parseMaintenanceFormValues,
    areMaintenanceSettingsEqual,
} from '@/types/maintenanceForm';
import { colors } from '@/theme';
import { ScreenHeader } from '@/components/ui/ScreenHeader';

export default function MaintenanceSettingsScreen() {
    const { t: localize } = useUiLocalization();
    const router = useRouter();
    const { settings, updateMaintenanceSettings, isSaving } = useSettings();
    const [values, setValues] = useState(() => toMaintenanceFormValues(settings.maintenance));
    const parsedSettings = parseMaintenanceFormValues(values);
    const valid = isValidMaintenanceSettings(parsedSettings);
    const hasChanges = !areMaintenanceSettingsEqual(parsedSettings, settings.maintenance);
    const saveChanges = async () => {
        if (!valid || !hasChanges || isSaving) {
            return;
        }

        const saved = await updateMaintenanceSettings(parsedSettings);

        if (!saved) {
            Alert.alert(
                localize('remaining.unable_to_save'),
                localize('remaining.your_maintenance_settings_could_not_be_saved_please_try_again'),
            );
            return;
        }

        router.back();
    };

    return (
        <Screen
            testID="maintenance-settings-screen"
            footer={
                <AppButton
                    testID="maintenance-settings-save"
                    title={isSaving ? localize('remaining.saving') : localize('review.save_changes')}
                    icon="check"
                    loading={isSaving}
                    onPress={saveChanges}
                    disabled={!valid || !hasChanges || isSaving}
                />
            }
        >
            <ScreenHeader
                title={localize('ui.maintenance_intervals')}
                variant="secondary"
                onBack={() => {
                    if (!isSaving) {
                        router.back();
                    }
                }}
            />
            <AppText color={colors.textSecondary} style={styles.description}>
                {localize('remaining.customize_reminders_based_on_your_components_and_riding_conditions')}
            </AppText>
            <MaintenanceIntervalForm values={values} onChange={setValues} disabled={isSaving} />
        </Screen>
    );
}

const styles = StyleSheet.create({ description: { fontSize: 13, lineHeight: 20, includeFontPadding: false } });
