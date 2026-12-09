import {
    maintenanceConfig,
    type MaintenanceComponentId,
} from '@/config/maintenance';

import {
    defaultCurrencyCode,
} from '@/config/currency';

import {
    isValidCurrencyCode,
    type CurrencyCode,
} from '@/constants/currencies';

export type MaintenanceSettings = {
    reminderIntervals: Record<
        MaintenanceComponentId,
        number
    >;

    warningPercent: number;
};

export type AppSettings = {
    currency: CurrencyCode;

    maintenance: MaintenanceSettings;

    onboardingCompleted: boolean;
};

export type OnboardingInput = {
    currency: CurrencyCode;

    maintenance: MaintenanceSettings;
};

export function getDefaultMaintenanceSettings(): MaintenanceSettings {
    return {
        reminderIntervals: {
            ...maintenanceConfig.reminderIntervals,
        },

        warningPercent:
        maintenanceConfig.warningPercent,
    };
}

export function getDefaultSettings(): AppSettings {
    return {
        currency: defaultCurrencyCode,

        maintenance:
            getDefaultMaintenanceSettings(),

        onboardingCompleted: false,
    };
}

export function isValidMaintenanceSettings(
    settings: MaintenanceSettings,
): boolean {
    const componentIds = Object.keys(
        maintenanceConfig.reminderIntervals,
    ) as MaintenanceComponentId[];

    return (
        componentIds.every((id) => {
            const interval =
                settings.reminderIntervals[id];

            return (
                Number.isFinite(interval) &&
                interval > 0
            );
        }) &&

        Number.isFinite(settings.warningPercent) &&
        settings.warningPercent > 0 &&
        settings.warningPercent < 100
    );
}

export function isValidOnboardingInput(
    input: OnboardingInput,
): boolean {
    return (
        isValidCurrencyCode(input.currency) &&

        isValidMaintenanceSettings(
            input.maintenance,
        )
    );
}