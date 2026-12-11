import {
    useState,
    useCallback,
    useRef,
    useEffect,
} from 'react';

import {
    Alert,
    View,
    StyleSheet,
    Platform,
    BackHandler,
} from 'react-native';

import { Screen } from '@/components/ui/Screen';
import { AppButton } from '@/components/ui/AppButton';

import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';

import {
    BackupPreviewCard,
} from '@/components/backup/BackupPreviewCard';

import {
    prepareBackupImport,
    restorePreparedBackup,
    BackupImportError,
} from '@/backup/services/backupImportService';

import {
    BackupValidationError,
} from '@/backup/validation/backupValidationError';

import type {
    PreparedBackup,
} from '@/backup/types/backup';

import {
    useAppReload,
} from '@/context/AppReloadContext';

import {
    colors,
    spacing,
    typography,
} from '@/theme';

import {
    OnboardingProgress,
} from '@/components/onboarding/OnboardingProgress';

import {
    WelcomeStep,
} from '@/components/onboarding/WelcomeStep';

import {
    CurrencyStep,
} from '@/components/onboarding/CurrencyStep';

import {
    MaintenanceStep,
} from '@/components/onboarding/MaintenanceStep';

import {
    SummaryStep,
} from '@/components/onboarding/SummaryStep';

import {
    useSettings,
} from '@/context/SettingsContext';

import type {
    CurrencyCode,
} from '@/constants/currencies';

import {
    isValidMaintenanceSettings,
} from '@/types/settings';

import {
    toMaintenanceFormValues,
    parseMaintenanceFormValues,
} from '@/types/maintenanceForm';

const TOTAL_STEPS = 4;

export default function OnboardingScreen() {
    const {
        settings,
        completeOnboarding,
        isSaving
    } = useSettings();

    const { reloadApplication } =
        useAppReload();

    const [preparedBackup, setPreparedBackup] =
        useState<PreparedBackup | null>(null);

    const [isPreparingImport, setIsPreparingImport] =
        useState(false);

    const [isRestoring, setIsRestoring] =
        useState(false);

    const importLock = useRef(false);

    const restoreLock = useRef(false);

    const confirmationLock = useRef(false);

    const importSupported =
        Platform.OS === 'android' ||
        Platform.OS === 'ios';

    const isBusy =
        isSaving ||
        isPreparingImport ||
        isRestoring;

    const [step, setStep] = useState(0);

    const [currency, setCurrency] =
        useState<CurrencyCode>(
            settings.currency,
        );

    const [maintenanceValues, setMaintenanceValues] =
        useState(
            () => toMaintenanceFormValues(
                settings.maintenance,
            ),
        );

    const maintenance =
        parseMaintenanceFormValues(
            maintenanceValues,
        );

    const maintenanceValid =
        isValidMaintenanceSettings(
            maintenance,
        );

    const isLastStep =
        step === TOTAL_STEPS - 1;

    const canContinue =
        step !== 2 || maintenanceValid;

    const goBack = useCallback(() => {
        if (
            isBusy ||
            importLock.current ||
            restoreLock.current
        ) {
            return;
        }

        setStep((previous) =>
            Math.max(0, previous - 1),
        );
    }, [isBusy]);

    const handleContinue = async () => {
        if (
            !canContinue ||
            isBusy ||
            importLock.current ||
            restoreLock.current
        ) {
            return;
        }

        if (!isLastStep) {
            setStep((previous) =>
                Math.min(
                    TOTAL_STEPS - 1,
                    previous + 1,
                ),
            );

            return;
        }

        const completed =
            await completeOnboarding({
                currency,
                maintenance,
            });

        if (!completed) {
            Alert.alert(
                'Unable to complete setup',
                'Your preferences could not be saved. Please try again.',
            );
        }
    };

    const handleSelectBackup = async () => {
        if (
            isSaving ||
            importLock.current ||
            restoreLock.current ||
            !importSupported
        ) {
            return;
        }

        importLock.current = true;

        setIsPreparingImport(true);

        try {
            const result =
                await prepareBackupImport();

            if (result.status === 'cancelled') {
                return;
            }

            if (
                !result.backup.preview.onboardingCompleted
            ) {
                Alert.alert(
                    'Incomplete backup',
                    'This backup does not contain a completed application setup. Please select a backup created after completing onboarding.',
                );

                return;
            }

            setPreparedBackup(result.backup);
        } catch (error) {
            if (error instanceof BackupValidationError) {
                Alert.alert(
                    'Invalid backup',
                    error.message,
                );

                return;
            }

            if (error instanceof BackupImportError) {
                Alert.alert(
                    'Unable to import backup',
                    error.message,
                );

                return;
            }

            Alert.alert(
                'Unable to import backup',
                'The selected backup could not be opened. Please try again.',
            );
        } finally {
            importLock.current = false;

            setIsPreparingImport(false);
        }
    };

    const handleRestore = (
        backup: PreparedBackup,
    ) => {
        if (
            isSaving ||
            importLock.current ||
            restoreLock.current
        ) {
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
                'Unable to restore backup',
                'Your backup could not be restored. Your existing data has not been replaced.',
            );

            return;
        }

        setPreparedBackup(null);

        reloadApplication();
    };

    const confirmRestore = () => {
        if (
            !preparedBackup ||
            isBusy ||
            restoreLock.current ||
            confirmationLock.current
        ) {
            return;
        }

        const backup = preparedBackup;

        confirmationLock.current = true;

        Alert.alert(
            'Restore backup?',
            'Your saved bicycle, maintenance history, expenses and application settings will be restored. Any existing application data will be replaced.',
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
                return <WelcomeStep />;

            case 1:
                return (
                    <CurrencyStep
                        currency={currency}
                        onChange={setCurrency}
                    />
                );

            case 2:
                return (
                    <MaintenanceStep
                        values={maintenanceValues}
                        onChange={
                            setMaintenanceValues
                        }
                    />
                );

            case 3:
                return (
                    <SummaryStep
                        currency={currency}
                        maintenance={maintenance}
                    />
                );

            default:
                return null;
        }
    };

    useEffect(() => {
        const subscription =
            BackHandler.addEventListener(
                'hardwareBackPress',
                () => {
                    if (
                        importLock.current ||
                        restoreLock.current ||
                        confirmationLock.current
                    ) {
                        return true;
                    }

                    if (preparedBackup) {
                        setPreparedBackup(null);

                        return true;
                    }

                    return false;
                },
            );

        return () => subscription.remove();
    }, [preparedBackup]);

    if (preparedBackup) {
        return (
            <Screen
                key="onboarding-backup-preview"
                footer={
                    <AppButton
                        title={
                            isRestoring
                                ? 'Restoring...'
                                : 'Restore backup'
                        }
                        icon="restore"
                        loading={isRestoring}
                        disabled={isBusy}
                        onPress={confirmRestore}
                    />
                }
            >
                <ScreenHeader
                    title="Restore backup"
                    variant="secondary"
                    onBack={() => {
                        if (
                            !restoreLock.current &&
                            !confirmationLock.current
                        ) {
                            setPreparedBackup(null);
                        }
                    }}
                />

                <BackupPreviewCard
                    preview={preparedBackup.preview}
                />

                <Card>
                    <AppText
                        style={styles.noticeTitle}
                    >
                        Restore your application data
                    </AppText>

                    <AppText
                        color={colors.textSecondary}
                        style={styles.description}
                    >
                        Your saved settings, bicycle,
                        maintenance history and expenses
                        will be restored. Any existing
                        application data will be replaced.
                    </AppText>
                </Card>
            </Screen>
        );
    }

    return (
        <Screen
            key={step}
            footer={
                <View style={styles.footerActions}>
                    <AppButton
                        title={
                            isSaving
                                ? 'Saving...'
                                : isLastStep
                                    ? 'Start using app'
                                    : 'Continue'
                        }
                        loading={isSaving}
                        onPress={handleContinue}
                        disabled={
                            !canContinue ||
                            isBusy
                        }
                    />

                    {step === 0 && importSupported && (
                        <AppButton
                            title={
                                isPreparingImport
                                    ? 'Opening backup...'
                                    : 'Import backup'
                            }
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
            <OnboardingProgress
                step={step}
                totalSteps={TOTAL_STEPS}
                onBack={goBack}
                disabled={isBusy}
            />

            {renderStep()}
        </Screen>
    );
}

const styles = StyleSheet.create({
    footerActions: {
        gap: spacing.sm,
    },

    noticeTitle: {
        ...typography.bodyMedium,
        includeFontPadding: false,
    },

    description: {
        ...typography.bodySmall,
        includeFontPadding: false,
    },
});