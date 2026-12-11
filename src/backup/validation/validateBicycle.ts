import type { BackupBicycle } from '../types/backup';
import {
    requireObject,
    requireNonEmptyString,
    requireNullableString,
    requireNonNegativeInteger,
    requireNullableDate,
    requireTimestamp,
} from './fieldValidators';
import { getTodayDate } from '@/types/garage';
import { BackupValidationError } from './backupValidationError';

export function validateBicycle(value: unknown, path = 'data.bicycle'): BackupBicycle | null {
    if (value === null) {
        return null;
    }

    const bicycle = requireObject(value, path);
    const purchasedAt = requireNullableDate(bicycle.purchasedAt, `${path}.purchasedAt`);

    if (purchasedAt !== null && purchasedAt > getTodayDate()) {
        throw new BackupValidationError(
            'invalid-value',
            'Purchase date cannot be in the future.',
            `${path}.purchasedAt`,
        );
    }

    return {
        id: requireNonEmptyString(bicycle.id, `${path}.id`),
        name: requireNonEmptyString(bicycle.name, `${path}.name`),
        brand: requireNullableString(bicycle.brand, `${path}.brand`),
        model: requireNullableString(bicycle.model, `${path}.model`),
        totalMileageM: requireNonNegativeInteger(bicycle.totalMileageM, `${path}.totalMileageM`),
        purchasedAt,
        notes: requireNullableString(bicycle.notes, `${path}.notes`),
        createdAt: requireTimestamp(bicycle.createdAt, `${path}.createdAt`),
        updatedAt: requireTimestamp(bicycle.updatedAt, `${path}.updatedAt`),
    };
}
