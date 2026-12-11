import type {
    ServiceComponentId,
    ServiceType,
} from '@/types/garage';

import type {
    BackupServiceRecord,
} from '../types/backup';

import {
    requireObject,
    requireNonEmptyString,
    requireNullableString,
    requireNonNegativeInteger,
    requireEnum,
    requireDate,
    requireTimestamp,
} from './fieldValidators';

import {
    BACKUP_COMPONENT_TYPES,
} from './validateComponent';

import {
    BACKUP_INSTALLATION_METHODS,
} from './validateReplacementRecord';

const BACKUP_SERVICE_COMPONENT_TYPES = [
    ...BACKUP_COMPONENT_TYPES,
    'general',
    'other',
] as const satisfies readonly ServiceComponentId[];

const BACKUP_SERVICE_TYPES = [
    'repair',
    'maintenance',
] as const satisfies readonly ServiceType[];

export function validateServiceRecord(
    value: unknown,
    path: string,
): BackupServiceRecord {
    const record =
        requireObject(value, path);

    return {
        id: requireNonEmptyString(
            record.id,
            `${path}.id`,
        ),

        bicycleId: requireNonEmptyString(
            record.bicycleId,
            `${path}.bicycleId`,
        ),

        componentType: requireEnum(
            record.componentType,
            BACKUP_SERVICE_COMPONENT_TYPES,
            `${path}.componentType`,
        ),

        type: requireEnum(
            record.type,
            BACKUP_SERVICE_TYPES,
            `${path}.type`,
        ),

        description: requireNonEmptyString(
            record.description,
            `${path}.description`,
        ),

        servicedAt: requireDate(
            record.servicedAt,
            `${path}.servicedAt`,
        ),

        servicedAtM: requireNonNegativeInteger(
            record.servicedAtM,
            `${path}.servicedAtM`,
        ),

        method: requireEnum(
            record.method,
            BACKUP_INSTALLATION_METHODS,
            `${path}.method`,
        ),

        notes: requireNullableString(
            record.notes,
            `${path}.notes`,
        ),

        createdAt: requireTimestamp(
            record.createdAt,
            `${path}.createdAt`,
        ),

        updatedAt: requireTimestamp(
            record.updatedAt,
            `${path}.updatedAt`,
        ),
    };
}