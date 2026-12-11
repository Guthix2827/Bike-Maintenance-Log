import {
    useState,
    useCallback,
} from 'react';

import {
    Alert,
    BackHandler,
} from 'react-native';

import { Screen } from '@/components/ui/Screen';
import { AppButton } from '@/components/ui/AppButton';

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
        if (isSaving) {
            return;
        }

        setStep((previous) =>
            Math.max(0, previous - 1),
        );
    }, [isSaving]);

    const handleContinue = async () => {
        if (!canContinue || isSaving) {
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

    return (
        <Screen
            key={step}
            footer={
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
                    disabled={!canContinue || isSaving}
                />
            }
        >
            <OnboardingProgress
                step={step}
                totalSteps={TOTAL_STEPS}
                onBack={goBack}
                disabled={isSaving}
            />

            {renderStep()}
        </Screen>
    );
}