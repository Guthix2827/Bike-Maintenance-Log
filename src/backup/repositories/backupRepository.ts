import { getDatabase } from '@/database/client';

import {
    appSettings,
    bicycles,
    components,
    replacementRecords,
    serviceRecords,
    expenses,
    type ComponentSnapshot,
} from '@/database/schema';

import {
    timestampToIso,
    nullableKmToMeters,
    isoToTimestamp,
    nullableMetersToKm,
} from '@/database/conversions';

import {
    validateBackup,
} from '../validation/validateBackup';

import type {
    BackupData,
    BackupComponentSnapshot,
} from '../types/backup';

function mapComponentSnapshot(
    snapshot: ComponentSnapshot,
): BackupComponentSnapshot {
    if (
        !snapshot ||
        snapshot.version !== 1 ||
        !snapshot.component
    ) {
        throw new Error(
            'Invalid or unsupported component snapshot.',
        );
    }

    const component = snapshot.component;

    return {
        version: 1,

        component: {
            id: component.id,
            name: component.name,

            installedAt: component.installedAt,

            installedAtM:
                nullableKmToMeters(
                    component.installedAtKm,
                ),

            brand: component.brand ?? null,
            model: component.model ?? null,
            notes: component.notes ?? null,

            voltage: component.voltage ?? null,
            capacityAh: component.capacityAh ?? null,
        },
    };
}

export function readBackupData(): BackupData {
    return getDatabase().transaction((tx) => {
        const settingsRows = tx
            .select()
            .from(appSettings)
            .all();

        const settings = settingsRows[0];

        if (
            settingsRows.length !== 1 ||
            !settings ||
            settings.id !== 1
        ) {
            throw new Error(
                'Invalid application settings.',
            );
        }

        const bicycleRows = tx
            .select()
            .from(bicycles)
            .all();

        if (bicycleRows.length > 1) {
            throw new Error(
                'Multiple bicycles are not supported.',
            );
        }

        const bicycle = bicycleRows[0] ?? null;

        const componentRows = tx
            .select()
            .from(components)
            .all();

        const replacementRows = tx
            .select()
            .from(replacementRecords)
            .all();

        const serviceRows = tx
            .select()
            .from(serviceRecords)
            .all();

        const expenseRows = tx
            .select()
            .from(expenses)
            .all();

        return {
            settings: {
                currency: settings.currency,

                onboardingCompleted:
                settings.onboardingCompleted,

                reminderIntervalsM: {
                    'front-brakes':
                    settings.frontBrakesIntervalM,

                    'rear-brakes':
                    settings.rearBrakesIntervalM,

                    'front-wheel':
                    settings.frontWheelIntervalM,

                    'rear-wheel':
                    settings.rearWheelIntervalM,

                    motor:
                    settings.motorIntervalM,
                },

                warningPercent:
                settings.warningPercent,

                createdAt:
                    timestampToIso(settings.createdAt),

                updatedAt:
                    timestampToIso(settings.updatedAt),
            },

            bicycle: bicycle
                ? {
                    ...bicycle,

                    createdAt:
                        timestampToIso(bicycle.createdAt),

                    updatedAt:
                        timestampToIso(bicycle.updatedAt),
                }
                : null,

            components: componentRows.map((row) => ({
                ...row,

                createdAt:
                    timestampToIso(row.createdAt),

                updatedAt:
                    timestampToIso(row.updatedAt),
            })),

            replacementRecords: replacementRows.map(
                (row) => ({
                    ...row,

                    previousComponent:
                        mapComponentSnapshot(
                            row.previousComponent,
                        ),

                    newComponent:
                        mapComponentSnapshot(
                            row.newComponent,
                        ),

                    createdAt:
                        timestampToIso(row.createdAt),
                }),
            ),

            serviceRecords: serviceRows.map((row) => ({
                ...row,

                createdAt:
                    timestampToIso(row.createdAt),

                updatedAt:
                    timestampToIso(row.updatedAt),
            })),

            expenses: expenseRows.map((row) => ({
                ...row,

                createdAt:
                    timestampToIso(row.createdAt),

                updatedAt:
                    timestampToIso(row.updatedAt),
            })),
        };
    });
}

function restoreComponentSnapshot(
    snapshot: BackupComponentSnapshot,
): ComponentSnapshot {
    const component = snapshot.component;

    return {
        version: 1,

        component: {
            id: component.id,
            name: component.name,

            installedAt:
            component.installedAt,

            installedAtKm:
                nullableMetersToKm(
                    component.installedAtM,
                ),

            brand:
                component.brand ?? undefined,

            model:
                component.model ?? undefined,

            notes:
                component.notes ?? undefined,

            voltage:
                component.voltage ?? undefined,

            capacityAh:
                component.capacityAh ?? undefined,
        },
    };
}

export function restoreBackupData(
    content: string,
): void {
    const { data } = validateBackup(content);

    const {
        settings,
        bicycle,
        components: backupComponents,
        replacementRecords: backupReplacements,
        serviceRecords: backupServices,
        expenses: backupExpenses,
    } = data;

    getDatabase().transaction((tx) => {
        // Remove existing application data.

        tx.delete(replacementRecords).run();

        tx.delete(serviceRecords).run();

        tx.delete(components).run();

        tx.delete(bicycles).run();

        tx.delete(expenses).run();

        tx.delete(appSettings).run();

        // Restore application settings.

        tx.insert(appSettings)
            .values({
                id: 1,

                currency:
                settings.currency,

                onboardingCompleted:
                settings.onboardingCompleted,

                frontBrakesIntervalM:
                    settings.reminderIntervalsM['front-brakes'],

                rearBrakesIntervalM:
                    settings.reminderIntervalsM['rear-brakes'],

                frontWheelIntervalM:
                    settings.reminderIntervalsM['front-wheel'],

                rearWheelIntervalM:
                    settings.reminderIntervalsM['rear-wheel'],

                motorIntervalM:
                settings.reminderIntervalsM.motor,

                warningPercent:
                settings.warningPercent,

                createdAt:
                    isoToTimestamp(settings.createdAt),

                updatedAt:
                    isoToTimestamp(settings.updatedAt),
            })
            .run();

        // Restore the bicycle, if present.

        if (bicycle) {
            tx.insert(bicycles)
                .values({
                    ...bicycle,

                    createdAt:
                        isoToTimestamp(bicycle.createdAt),

                    updatedAt:
                        isoToTimestamp(bicycle.updatedAt),
                })
                .run();
        }

        // Restore component slots.

        for (const component of backupComponents) {
            tx.insert(components)
                .values({
                    ...component,

                    createdAt:
                        isoToTimestamp(component.createdAt),

                    updatedAt:
                        isoToTimestamp(component.updatedAt),
                })
                .run();
        }

        // Restore historical replacement records.

        for (const record of backupReplacements) {
            tx.insert(replacementRecords)
                .values({
                    ...record,

                    previousComponent:
                        restoreComponentSnapshot(
                            record.previousComponent,
                        ),

                    newComponent:
                        restoreComponentSnapshot(
                            record.newComponent,
                        ),

                    createdAt:
                        isoToTimestamp(record.createdAt),
                })
                .run();
        }

        // Restore service history.

        for (const record of backupServices) {
            tx.insert(serviceRecords)
                .values({
                    ...record,

                    createdAt:
                        isoToTimestamp(record.createdAt),

                    updatedAt:
                        isoToTimestamp(record.updatedAt),
                })
                .run();
        }

        // Restore independent financial records.

        for (const expense of backupExpenses) {
            tx.insert(expenses)
                .values({
                    ...expense,

                    createdAt:
                        isoToTimestamp(expense.createdAt),

                    updatedAt:
                        isoToTimestamp(expense.updatedAt),
                })
                .run();
        }
    });
}