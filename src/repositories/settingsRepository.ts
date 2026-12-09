import { and, eq } from 'drizzle-orm';

import { getDatabase } from '@/database/client';

import {
    appSettings,
    type AppSettingsRow,
} from '@/database/schema';

import {
    kmToMeters,
    metersToKm,
} from '@/database/conversions';

import {
    getDefaultMaintenanceSettings,
    isValidMaintenanceSettings,
    isValidOnboardingInput,
    type AppSettings,
    type MaintenanceSettings,
    type OnboardingInput,
} from '@/types/settings';

import {
    isValidCurrencyCode,
} from '@/constants/currencies';

import {
    seedMockExpenses,
} from '@/database/seedDevelopment';

const SETTINGS_ID = 1;

function mapSettingsRow(
    row: AppSettingsRow,
): AppSettings {
    const settings: AppSettings = {
        currency: row.currency,

        onboardingCompleted:
        row.onboardingCompleted,

        maintenance: {
            reminderIntervals: {
                'front-brakes':
                    metersToKm(row.frontBrakesIntervalM),

                'rear-brakes':
                    metersToKm(row.rearBrakesIntervalM),

                'front-wheel':
                    metersToKm(row.frontWheelIntervalM),

                'rear-wheel':
                    metersToKm(row.rearWheelIntervalM),

                motor:
                    metersToKm(row.motorIntervalM),
            },

            warningPercent:
            row.warningPercent,
        },
    };

    if (
        !isValidCurrencyCode(settings.currency) ||
        !isValidMaintenanceSettings(settings.maintenance)
    ) {
        throw new Error(
            'Stored application settings are invalid.',
        );
    }

    return settings;
}

function mapMaintenanceSettings(
    settings: MaintenanceSettings,
) {
    if (!isValidMaintenanceSettings(settings)) {
        throw new RangeError(
            'Invalid maintenance settings.',
        );
    }

    const intervals = settings.reminderIntervals;

    const values = {
        frontBrakesIntervalM:
            kmToMeters(intervals['front-brakes']),

        rearBrakesIntervalM:
            kmToMeters(intervals['rear-brakes']),

        frontWheelIntervalM:
            kmToMeters(intervals['front-wheel']),

        rearWheelIntervalM:
            kmToMeters(intervals['rear-wheel']),

        motorIntervalM:
            kmToMeters(intervals.motor),
    };

    if (
        Object.values(values).some(
            (interval) => interval <= 0,
        )
    ) {
        throw new RangeError(
            'Maintenance intervals must be at least one meter.',
        );
    }

    return {
        ...values,

        warningPercent:
        settings.warningPercent,
    };
}

export async function getSettings(): Promise<AppSettings> {
    const row = getDatabase()
        .select()
        .from(appSettings)
        .where(
            eq(appSettings.id, SETTINGS_ID),
        )
        .get();

    if (!row) {
        throw new Error(
            'Application settings have not been initialized.',
        );
    }

    return mapSettingsRow(row);
}

export async function updateMaintenanceSettings(
    input: MaintenanceSettings,
): Promise<AppSettings> {
    const values =
        mapMaintenanceSettings(input);

    const row = getDatabase()
        .update(appSettings)
        .set({
            ...values,

            updatedAt: Date.now(),
        })
        .where(
            eq(appSettings.id, SETTINGS_ID),
        )
        .returning()
        .get();

    if (!row) {
        throw new Error(
            'Failed to update maintenance settings.',
        );
    }

    return mapSettingsRow(row);
}

export async function resetMaintenanceSettings(): Promise<AppSettings> {
    return updateMaintenanceSettings(
        getDefaultMaintenanceSettings(),
    );
}

export async function completeOnboarding(
    input: OnboardingInput,
): Promise<AppSettings> {
    if (!isValidOnboardingInput(input)) {
        throw new RangeError(
            'Invalid onboarding settings.',
        );
    }

    const values =
        mapMaintenanceSettings(input.maintenance);

    return getDatabase().transaction((tx) => {
        const row = tx
            .update(appSettings)
            .set({
                ...values,
                currency: input.currency,
                onboardingCompleted: true,
                updatedAt: Date.now(),
            })
            .where(
                and(
                    eq(appSettings.id, SETTINGS_ID),
                    eq(appSettings.onboardingCompleted, false,),
                ),
            )
            .returning()
            .get();

        if (!row) {
            throw new Error(
                'Onboarding has already been completed or settings are missing.',
            );
        }

        seedMockExpenses(tx);

        return mapSettingsRow(row);
    });
}