import type {
    ComponentId,
} from '@/types/garage';

import type {
    BackupComponent,
    BackupComponentData,
    BackupComponentSnapshot,
} from '../types/backup';

import {
    BackupValidationError,
} from './backupValidationError';

import {
    getTodayDate,
} from '@/types/garage';

import {
    requireObject,
    requireEnum,
    requireNonEmptyString,
    requireNullableString,
    requireNullableDate,
    requireNullableNonNegativeInteger,
    requireNullablePositiveNumber,
    requireTimestamp,
    type UnknownObject,
} from './fieldValidators';

export const BACKUP_COMPONENT_TYPES = [
    'front-brakes',
    'rear-brakes',
    'front-wheel',
    'rear-wheel',
    'motor',
    'battery',
] as const satisfies readonly ComponentId[];

function validateComponentData(
    component: UnknownObject,
    componentType: ComponentId,
    path: string,
): BackupComponentData {
    const voltage =
        requireNullablePositiveNumber(
            component.voltage,
            `${path}.voltage`,
        );

    const capacityAh =
        requireNullablePositiveNumber(
            component.capacityAh,
            `${path}.capacityAh`,
        );

    if (
        componentType !== 'battery' &&
        (voltage !== null || capacityAh !== null)
    ) {
        throw new BackupValidationError(
            'invalid-value',
            'Only batteries may contain battery specifications.',
            path,
        );
    }

    return {
        name: requireNonEmptyString(
            component.name,
            `${path}.name`,
        ),

        installedAt: requireNullableDate(
            component.installedAt,
            `${path}.installedAt`,
        ),

        installedAtM:
            requireNullableNonNegativeInteger(
                component.installedAtM,
                `${path}.installedAtM`,
            ),

        brand: requireNullableString(
            component.brand,
            `${path}.brand`,
        ),

        model: requireNullableString(
            component.model,
            `${path}.model`,
        ),

        notes: requireNullableString(
            component.notes,
            `${path}.notes`,
        ),

        voltage,
        capacityAh,
    };
}

export function validateComponent(
    value: unknown,
    path: string,
): BackupComponent {
    const component =
        requireObject(value, path);

    const componentType = requireEnum(
        component.componentType,
        BACKUP_COMPONENT_TYPES,
        `${path}.componentType`,
    );

    return {
        id: requireNonEmptyString(
            component.id,
            `${path}.id`,
        ),

        bicycleId: requireNonEmptyString(
            component.bicycleId,
            `${path}.bicycleId`,
        ),

        componentType,

        ...validateComponentData(
            component,
            componentType,
            path,
        ),

        createdAt: requireTimestamp(
            component.createdAt,
            `${path}.createdAt`,
        ),

        updatedAt: requireTimestamp(
            component.updatedAt,
            `${path}.updatedAt`,
        ),
    };
}

export function validateComponentSnapshot(
    value: unknown,
    path: string,
): BackupComponentSnapshot {
    const snapshot =
        requireObject(value, path);

    if (snapshot.version !== 1) {
        throw new BackupValidationError(
            'unsupported-version',
            'Unsupported component snapshot version.',
            `${path}.version`,
        );
    }

    const component = requireObject(
        snapshot.component,
        `${path}.component`,
    );

    const componentType = requireEnum(
        component.id,
        BACKUP_COMPONENT_TYPES,
        `${path}.component.id`,
    );

    const componentData = validateComponentData(
        component,
        componentType,
        `${path}.component`,
    );

    if (
        componentData.installedAt !== null &&
        componentData.installedAt > getTodayDate()
    ) {
        throw new BackupValidationError(
            'invalid-value',
            'Snapshot installation date cannot be in the future.',
            `${path}.component.installedAt`,
        );
    }

    return {
        version: 1,
        component: {
            id: componentType,
            ...componentData,
        },
    };
}