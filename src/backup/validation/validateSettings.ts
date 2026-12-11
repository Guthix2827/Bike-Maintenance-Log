import type {
    BackupSettings,
} from '../types/backup';

import {
    BackupValidationError,
} from './backupValidationError';

import {
    requireObject,
    requireCurrency,
    requireBoolean,
    requirePositiveInteger,
    requirePositiveNumber,
    requireTimestamp,
} from './fieldValidators';

export function validateSettings(
    value: unknown,
    path = 'data.settings',
): BackupSettings {
    const settings =
        requireObject(value, path);

    const intervals = requireObject(
        settings.reminderIntervalsM,
        `${path}.reminderIntervalsM`,
    );

    const warningPercent =
        requirePositiveNumber(
            settings.warningPercent,
            `${path}.warningPercent`,
        );

    if (warningPercent >= 100) {
        throw new BackupValidationError(
            'invalid-value',
            'Warning percentage must be below 100.',
            `${path}.warningPercent`,
        );
    }

    return {
        currency: requireCurrency(
            settings.currency,
            `${path}.currency`,
        ),

        onboardingCompleted: requireBoolean(
            settings.onboardingCompleted,
            `${path}.onboardingCompleted`,
        ),

        reminderIntervalsM: {
            'front-brakes': requirePositiveInteger(
                intervals['front-brakes'],
                `${path}.reminderIntervalsM.front-brakes`,
            ),

            'rear-brakes': requirePositiveInteger(
                intervals['rear-brakes'],
                `${path}.reminderIntervalsM.rear-brakes`,
            ),

            'front-wheel': requirePositiveInteger(
                intervals['front-wheel'],
                `${path}.reminderIntervalsM.front-wheel`,
            ),

            'rear-wheel': requirePositiveInteger(
                intervals['rear-wheel'],
                `${path}.reminderIntervalsM.rear-wheel`,
            ),

            motor: requirePositiveInteger(
                intervals.motor,
                `${path}.reminderIntervalsM.motor`,
            ),
        },

        warningPercent,

        createdAt: requireTimestamp(
            settings.createdAt,
            `${path}.createdAt`,
        ),

        updatedAt: requireTimestamp(
            settings.updatedAt,
            `${path}.updatedAt`,
        ),
    };
}