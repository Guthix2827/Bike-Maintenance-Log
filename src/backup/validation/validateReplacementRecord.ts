import type {
    InstallationMethod,
} from '@/types/garage';

import type {
    BackupReplacementRecord,
} from '../types/backup';

import {
    BackupValidationError,
} from './backupValidationError';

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
    validateComponentSnapshot,
} from './validateComponent';

export const BACKUP_INSTALLATION_METHODS = [
    'self',
    'professional',
] as const satisfies readonly InstallationMethod[];

export function validateReplacementRecord(
    value: unknown,
    path: string,
): BackupReplacementRecord {
    const record =
        requireObject(value, path);

    const previousComponent =
        validateComponentSnapshot(
            record.previousComponent,
            `${path}.previousComponent`,
        );

    const newComponent =
        validateComponentSnapshot(
            record.newComponent,
            `${path}.newComponent`,
        );

    const replacedAt = requireDate(
        record.replacedAt,
        `${path}.replacedAt`,
    );

    const replacedAtM =
        requireNonNegativeInteger(
            record.replacedAtM,
            `${path}.replacedAtM`,
        );

    if (
        previousComponent.component.id !==
        newComponent.component.id
    ) {
        throw new BackupValidationError(
            'invalid-relationship',
            'Replacement snapshots must refer to the same component type.',
            path,
        );
    }

    if (
        newComponent.component.installedAt !==
        replacedAt
    ) {
        throw new BackupValidationError(
            'invalid-relationship',
            'Component installation date does not match the replacement date.',
            `${path}.newComponent.component.installedAt`,
        );
    }

    if (
        newComponent.component.installedAtM !==
        replacedAtM
    ) {
        throw new BackupValidationError(
            'invalid-relationship',
            'Component installation mileage does not match the replacement mileage.',
            `${path}.newComponent.component.installedAtM`,
        );
    }

    return {
        id: requireNonEmptyString(
            record.id,
            `${path}.id`,
        ),

        componentId: requireNonEmptyString(
            record.componentId,
            `${path}.componentId`,
        ),

        previousComponent,
        newComponent,

        replacedAt,
        replacedAtM,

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
    };
}