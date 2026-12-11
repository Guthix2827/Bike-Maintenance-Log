import {
    getTodayDate,
} from '@/types/garage';

import type {
    BackupData,
} from '../types/backup';

import {
    BackupValidationError,
} from './backupValidationError';

import {
    BACKUP_COMPONENT_TYPES,
} from './validateComponent';

function fail(
    message: string,
    path: string,
): never {
    throw new BackupValidationError(
        'invalid-relationship',
        message,
        path,
    );
}

function requireUniqueIds<T extends { id: string }>(
    records: readonly T[],
    path: string,
): void {
    const ids = new Set<string>();

    records.forEach((record, index) => {
        if (ids.has(record.id)) {
            fail(
                'Duplicate record identifier.',
                `${path}[${index}].id`,
            );
        }

        ids.add(record.id);
    });
}

function requireMileageWithinTotal(
    mileageM: number | null,
    totalMileageM: number,
    path: string,
): void {
    if (
        mileageM !== null &&
        mileageM > totalMileageM
    ) {
        fail(
            'Recorded mileage exceeds bicycle mileage.',
            path,
        );
    }
}

export function validateRelationships(
    data: BackupData,
): void {
    const {
        settings,
        bicycle,
        components,
        replacementRecords,
        serviceRecords,
        expenses,
    } = data;

    requireUniqueIds(
        components,
        'data.components',
    );

    requireUniqueIds(
        replacementRecords,
        'data.replacementRecords',
    );

    requireUniqueIds(
        serviceRecords,
        'data.serviceRecords',
    );

    requireUniqueIds(
        expenses,
        'data.expenses',
    );

    // Expenses are independent of bicycle ownership.

    if (
        !settings.onboardingCompleted &&
        expenses.length > 0
    ) {
        fail(
            'Expenses require completed onboarding.',
            'data.expenses',
        );
    }

    const today = getTodayDate();

    expenses.forEach((expense, index) => {
        const path = `data.expenses[${index}]`;

        if (expense.currency !== settings.currency) {
            fail(
                'Expense currency does not match application currency.',
                `${path}.currency`,
            );
        }

        if (expense.date > today) {
            fail(
                'Expense date cannot be in the future.',
                `${path}.date`,
            );
        }
    });

    // Garage records require an existing bicycle.

    if (!bicycle) {
        if (components.length > 0) {
            fail(
                'Components require a bicycle.',
                'data.components',
            );
        }

        if (replacementRecords.length > 0) {
            fail(
                'Replacement records require a bicycle.',
                'data.replacementRecords',
            );
        }

        if (serviceRecords.length > 0) {
            fail(
                'Service records require a bicycle.',
                'data.serviceRecords',
            );
        }

        return;
    }

    // Every bicycle must have exactly six component slots.

    if (
        components.length !==
        BACKUP_COMPONENT_TYPES.length
    ) {
        fail(
            'The bicycle must contain all required component slots.',
            'data.components',
        );
    }

    const componentTypes = new Set<string>();

    const componentsById = new Map(
        components.map((component) => [
            component.id,
            component,
        ]),
    );

    components.forEach((component, index) => {
        const path = `data.components[${index}]`;

        if (component.bicycleId !== bicycle.id) {
            fail(
                'Component references an unknown bicycle.',
                `${path}.bicycleId`,
            );
        }

        if (
            componentTypes.has(
                component.componentType,
            )
        ) {
            fail(
                'Duplicate component type.',
                `${path}.componentType`,
            );
        }

        componentTypes.add(
            component.componentType,
        );

        requireMileageWithinTotal(
            component.installedAtM,
            bicycle.totalMileageM,
            `${path}.installedAtM`,
        );
    });

    for (const componentType of BACKUP_COMPONENT_TYPES) {
        if (!componentTypes.has(componentType)) {
            fail(
                `Missing required component: ${componentType}.`,
                'data.components',
            );
        }
    }

    // Replacement records reference database component IDs.

    replacementRecords.forEach((record, index) => {
        const path =
            `data.replacementRecords[${index}]`;

        const component =
            componentsById.get(record.componentId);

        if (!component) {
            fail(
                'Replacement references an unknown component.',
                `${path}.componentId`,
            );
        }

        if (
            record.previousComponent.component.id !==
            component.componentType
        ) {
            fail(
                'Previous snapshot does not match the component type.',
                `${path}.previousComponent.component.id`,
            );
        }

        if (
            record.newComponent.component.id !==
            component.componentType
        ) {
            fail(
                'New snapshot does not match the component type.',
                `${path}.newComponent.component.id`,
            );
        }

        requireMileageWithinTotal(
            record.replacedAtM,
            bicycle.totalMileageM,
            `${path}.replacedAtM`,
        );

        const previousMileageM =
            record.previousComponent.component.installedAtM;

        if (
            previousMileageM !== null &&
            previousMileageM > record.replacedAtM
        ) {
            fail(
                'Previous installation mileage exceeds replacement mileage.',
                `${path}.previousComponent.component.installedAtM`,
            );
        }
    });

    // Service records reference the bicycle directly.

    serviceRecords.forEach((record, index) => {
        const path =
            `data.serviceRecords[${index}]`;

        if (record.bicycleId !== bicycle.id) {
            fail(
                'Service record references an unknown bicycle.',
                `${path}.bicycleId`,
            );
        }

        requireMileageWithinTotal(
            record.servicedAtM,
            bicycle.totalMileageM,
            `${path}.servicedAtM`,
        );
    });
}