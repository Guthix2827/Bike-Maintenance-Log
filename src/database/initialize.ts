import { migrate } from 'drizzle-orm/expo-sqlite/migrator';

import migrations from '../../drizzle/migrations';

import { getDatabase } from './client';

import { appSettings } from './schema';

import { kmToMeters } from './conversions';

import {
    getDefaultSettings,
} from '@/types/settings';

import { seedDevelopmentData } from './seedDevelopment';

let initializationPromise: Promise<void> | null = null;

async function initializeDefaultSettings(): Promise<void> {
    const existing = getDatabase()
        .select({
            id: appSettings.id,
        })
        .from(appSettings)
        .limit(1)
        .get();

    if (existing) {
        return;
    }

    const settings = getDefaultSettings();

    const intervals =
        settings.maintenance.reminderIntervals;

    const now = Date.now();

    getDatabase().insert(appSettings)
        .values({
            id: 1,

            currency: settings.currency,

            onboardingCompleted:
            settings.onboardingCompleted,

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

            warningPercent:
            settings.maintenance.warningPercent,

            createdAt: now,

            updatedAt: now,
        })
        .onConflictDoNothing({
            target: appSettings.id,
        })
        .run();
}

async function performInitialization(): Promise<void> {
    await migrate(
        getDatabase(),
        migrations,
    );
    await initializeDefaultSettings();
    seedDevelopmentData();
}

export function initializeDatabase(): Promise<void> {
    if (!initializationPromise) {
        initializationPromise =
            performInitialization()
                .catch((error: unknown) => {
                    initializationPromise = null;
                    throw error;
                });
    }

    return initializationPromise;
}