import { BACKUP_FORMAT, BACKUP_FORMAT_VERSION, type BackupFileV1 } from '@/backup/types/backup';
import { BACKUP_COMPONENT_TYPES } from '@/backup/validation/validateComponent';

export function createBackupFixture(): BackupFileV1 {
    const timestamp = '2026-01-01T10:00:00.000Z';
    const bicycleId = 'bicycle-1';

    return {
        format: BACKUP_FORMAT,
        formatVersion: BACKUP_FORMAT_VERSION,
        appVersion: '1.0.0',
        createdAt: timestamp,
        data: {
            settings: {
                currency: 'ILS',
                onboardingCompleted: true,
                reminderIntervalsM: {
                    'front-brakes': 1500000,
                    'rear-brakes': 2000000,
                    'front-wheel': 4000000,
                    'rear-wheel': 2500000,
                    motor: 10000000,
                },
                warningPercent: 80,
                createdAt: timestamp,
                updatedAt: timestamp,
            },
            bicycle: {
                id: bicycleId,
                name: 'Test bicycle',
                brand: null,
                model: null,
                totalMileageM: 1000000,
                purchasedAt: '2026-01-01',
                notes: null,
                createdAt: timestamp,
                updatedAt: timestamp,
            },
            components: BACKUP_COMPONENT_TYPES.map(componentType => ({
                id: `component-${componentType}`,
                bicycleId,
                componentType,
                name: componentType,
                installedAt: '2026-01-01',
                installedAtM: 0,
                brand: null,
                model: null,
                notes: null,
                voltage: componentType === 'battery' ? 48 : null,
                capacityAh: componentType === 'battery' ? 20 : null,
                createdAt: timestamp,
                updatedAt: timestamp,
            })),
            replacementRecords: [],
            serviceRecords: [],
            expenses: [
                {
                    id: 'expense-1',
                    description: 'Brake pads',
                    category: 'parts',
                    amountMinor: 12550,
                    currency: 'ILS',
                    date: '2026-01-01',
                    supplier: null,
                    paymentMethod: 'cash',
                    notes: null,
                    createdAt: timestamp,
                    updatedAt: timestamp,
                },
            ],
        },
    };
}

export function createReplacementBackupFixture(): BackupFileV1 {
    const backup = createBackupFixture();
    const component = backup.data.components[0];

    backup.data.replacementRecords.push({
        id: 'replacement-1',
        componentId: component.id,
        previousComponent: {
            version: 1,
            component: {
                id: component.componentType,
                name: component.name,
                installedAt: '2026-01-01',
                installedAtM: 0,
                brand: null,
                model: null,
                notes: null,
                voltage: null,
                capacityAh: null,
            },
        },
        newComponent: {
            version: 1,
            component: {
                id: component.componentType,
                name: component.name,
                installedAt: '2026-02-01',
                installedAtM: 750000,
                brand: 'Shimano',
                model: null,
                notes: null,
                voltage: null,
                capacityAh: null,
            },
        },
        replacedAt: '2026-02-01',
        replacedAtM: 750000,
        method: 'professional',
        notes: null,
        createdAt: '2026-02-01T10:00:00.000Z',
    });

    component.installedAt = '2026-02-01';
    component.installedAtM = 750000;
    component.brand = 'Shimano';
    component.updatedAt = '2026-02-01T10:00:00.000Z';

    return backup;
}

export function createServiceBackupFixture(): BackupFileV1 {
    const backup = createBackupFixture();

    backup.data.serviceRecords.push({
        id: 'service-1',
        bicycleId: backup.data.bicycle!.id,
        componentType: 'front-brakes',
        type: 'maintenance',
        description: 'Brake adjustment',
        servicedAt: '2026-02-01',
        servicedAtM: 500000,
        method: 'self',
        notes: null,
        createdAt: '2026-02-01T10:00:00.000Z',
        updatedAt: '2026-02-01T10:00:00.000Z',
    });

    return backup;
}
