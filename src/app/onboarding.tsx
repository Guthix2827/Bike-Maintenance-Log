import { useLocalization as useUiLocalization, useLocalization } from '@/localization';
import { useState, useCallback, useRef, useEffect } from 'react';
import { Alert, View, StyleSheet, Platform, BackHandler } from 'react-native';
import { Screen } from '@/components/ui/Screen';
import { AppButton } from '@/components/ui/AppButton';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { BackupPreviewCard } from '@/components/backup/BackupPreviewCard';
import { prepareBackupImport, restorePreparedBackup, BackupImportError } from '@/backup/services/backupImportService';
import { BackupValidationError } from '@/backup/validation/backupValidationError';
import type { PreparedBackup } from '@/backup/types/backup';
import { useAppReload } from '@/context/AppReloadContext';
import { colors, spacing, typography } from '@/theme';
import { OnboardingProgress } from '@/components/onboarding/OnboardingProgress';
import { WelcomeStep } from '@/components/onboarding/WelcomeStep';
import { CurrencyStep } from '@/components/onboarding/CurrencyStep';
import { MaintenanceStep } from '@/components/onboarding/MaintenanceStep';
import { SummaryStep } from '@/components/onboarding/SummaryStep';
import { useSettings } from '@/context/SettingsContext';
import type { CurrencyCode } from '@/constants/currencies';
import { isValidMaintenanceSettings } from '@/types/settings';
import { toMaintenanceFormValues, parseMaintenanceFormValues } from '@/types/maintenanceForm';
import { LanguageStep } from '@/components/onboarding/LanguageStep';

const TOTAL_STEPS = 5;

export default function OnboardingScreen() {
    const { t: localize } = useUiLocalization();
    const { settings, completeOnboarding, isSaving } = useSettings();
    const { t } = useLocalization();
    const { reloadApplication } = useAppReload();
    const [preparedBackup, setPreparedBackup] = useState<PreparedBackup | null>(null);
    const [isPreparingImport, setIsPreparingImport] = useState(false);
    const [isRestoring, setIsRestoring] = useState(false);
    const importLock = useRef(false);
    const restoreLock = useRef(false);
    const confirmationLock = useRef(false);
    const importSupported = Platform.OS === 'android' || Platform.OS === 'ios';
    const isBusy = isSaving || isPreparingImport || isRestoring;
    const [step, setStep] = useState(0);
    const [currency, setCurrency] = useState<CurrencyCode>(settings.currency);
    const [maintenanceValues, setMaintenanceValues] = useState(() => toMaintenanceFormValues(settings.maintenance));
    const maintenance = parseMaintenanceFormValues(maintenanceValues);
    const maintenanceValid = isValidMaintenanceSettings(maintenance);
    const isLastStep = step === TOTAL_STEPS - 1;
    const canContinue = step !== 3 || maintenanceValid;
    const goBack = useCallback(() => {
        if (isBusy || importLock.current || restoreLock.current) {
            return;
        }

        setStep(previous => Math.max(0, previous - 1));
    }, [isBusy]);
    const handleContinue = async () => {
        if (!canContinue || isBusy || importLock.current || restoreLock.current) {
            return;
        }

        if (!isLastStep) {
            setStep(previous => Math.min(TOTAL_STEPS - 1, previous + 1));
            return;
        }

        const completed = await completeOnboarding({ currency, maintenance });

        if (!completed) {
            Alert.alert(
                localize('remaining.unable_to_complete_setup'),
                localize('remaining.your_preferences_could_not_be_saved_please_try_again'),
            );
        }
    };
    const handleSelectBackup = async () => {
        if (isSaving || importLock.current || restoreLock.current || !importSupported) {
            return;
        }

        importLock.current = true;
        setIsPreparingImport(true);

        try {
            const result = await prepareBackupImport();

            if (result.status === 'cancelled') {
                return;
            }

            if (!result.backup.preview.onboardingCompleted) {
                Alert.alert(
                    localize('review.incomplete_backup'),
                    localize(
                        'review.this_backup_does_not_contain_a_completed_application_setup_please_select_a_backup_created_after',
                    ),
                );
                return;
            }

            setPreparedBackup(result.backup);
        } catch (error) {
            if (error instanceof BackupValidationError) {
                Alert.alert(localize('remaining.invalid_backup'), error.message);
                return;
            }

            if (error instanceof BackupImportError) {
                Alert.alert(localize('remaining.unable_to_import_backup'), error.message);
                return;
            }

            Alert.alert(
                localize('remaining.unable_to_import_backup'),
                localize('remaining.the_selected_backup_could_not_be_opened_please_try_again'),
            );
        } finally {
            importLock.current = false;
            setIsPreparingImport(false);
        }
    };
    const handleRestore = (backup: PreparedBackup) => {
        if (isSaving || importLock.current || restoreLock.current) {
            return;
        }

        restoreLock.current = true;
        setIsRestoring(true);

        try {
            restorePreparedBackup(backup);
        } catch {
            restoreLock.current = false;
            setIsRestoring(false);
            Alert.alert(
                localize('review.unable_to_restore_backup'),
                localize('review.your_backup_could_not_be_restored_your_existing_data_has_not_been_replaced'),
            );
            return;
        }

        setPreparedBackup(null);
        reloadApplication();
    };
    const confirmRestore = () => {
        if (!preparedBackup || isBusy || restoreLock.current || confirmationLock.current) {
            return;
        }

        const backup = preparedBackup;
        confirmationLock.current = true;
        Alert.alert(
            localize('review.restore_question'),
            localize(
                'review.your_saved_bicycle_maintenance_history_expenses_and_application_settings_will_be_restored_any_e',
            ),
            [
                {
                    text: 'Cancel',
                    style: 'cancel',
                    onPress: () => {
                        confirmationLock.current = false;
                    },
                },
                {
                    text: 'Restore',
                    style: 'destructive',
                    onPress: () => {
                        confirmationLock.current = false;
                        handleRestore(backup);
                    },
                },
            ],
            {
                cancelable: true,
                onDismiss: () => {
                    confirmationLock.current = false;
                },
            },
        );
    };
    const renderStep = () => {
        switch (step) {
            case 0:
                return <LanguageStep />;

            case 1:
                return <WelcomeStep />;

            case 2:
                return <CurrencyStep currency={currency} onChange={setCurrency} />;

            case 3:
                return <MaintenanceStep values={maintenanceValues} onChange={setMaintenanceValues} />;

            case 4:
                return <SummaryStep currency={currency} maintenance={maintenance} />;

            default:
                return null;
        }
    };
    useEffect(() => {
        const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
            if (importLock.current || restoreLock.current || confirmationLock.current) {
                return true;
            }

            if (preparedBackup) {
                setPreparedBackup(null);
                return true;
            }

            return false;
        });

        return () => subscription.remove();
    }, [preparedBackup]);

    if (preparedBackup) {
        return (
            <Screen
                key="onboarding-backup-preview"
                footer={
                    <AppButton
                        testID="onboarding-restore"
                        title={isRestoring ? localize('review.restoring') : localize('review.restore_backup')}
                        icon="restore"
                        loading={isRestoring}
                        disabled={isBusy}
                        onPress={confirmRestore}
                    />
                }
            >
                <ScreenHeader
                    title={localize('ui.restore_backup')}
                    variant="secondary"
                    onBack={() => {
                        if (!restoreLock.current && !confirmationLock.current) {
                            setPreparedBackup(null);
                        }
                    }}
                />
                <BackupPreviewCard preview={preparedBackup.preview} />
                <Card>
                    <AppText style={styles.noticeTitle}>{localize('ui.restore_your_application_data')}</AppText>
                    <AppText color={colors.textSecondary} style={styles.description}>
                        {localize(
                            'review.your_saved_settings_bicycle_maintenance_history_and_expenses_will_be_restored_any_existing_appl',
                        )}
                    </AppText>
                </Card>
            </Screen>
        );
    }

    return (
        <Screen
            testID="onboarding-screen"
            key={step}
            footer={
                <View style={styles.footerActions}>
                    <AppButton
                        testID={isLastStep ? 'onboarding-finish' : 'onboarding-continue'}
                        title={isSaving ? t('setup.saving') : isLastStep ? t('setup.start') : t('common.continue')}
                        loading={isSaving}
                        onPress={handleContinue}
                        disabled={!canContinue || isBusy}
                    />
                    {step === 1 && importSupported && (
                        <AppButton
                            testID="onboarding-import"
                            title={isPreparingImport ? t('setup.opening') : t('setup.importBackup')}
                            icon="upload"
                            variant="secondary"
                            loading={isPreparingImport}
                            disabled={isBusy}
                            onPress={handleSelectBackup}
                        />
                    )}
                </View>
            }
        >
            <OnboardingProgress step={step} totalSteps={TOTAL_STEPS} onBack={goBack} disabled={isBusy} />
            {renderStep()}
        </Screen>
    );
}

const styles = StyleSheet.create({
    footerActions: { gap: spacing.sm },
    noticeTitle: { ...typography.bodyMedium, includeFontPadding: false },
    description: { ...typography.bodySmall, includeFontPadding: false },
});
