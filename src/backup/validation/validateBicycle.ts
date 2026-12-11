import type {
    BackupBicycle,
} from '../types/backup';

import {
    requireObject,
    requireNonEmptyString,
    requireNullableString,
    requireNonNegativeInteger,
    requireNullableDate,
    requireTimestamp,
} from './fieldValidators';

export function validateBicycle(
    value: unknown,
    path = 'data.bicycle',
): BackupBicycle | null {
    if (value === null) {
        return null;
    }

    const bicycle =
        requireObject(value, path);

    return {
        id: requireNonEmptyString(
            bicycle.id,
            `${path}.id`,
        ),

        name: requireNonEmptyString(
            bicycle.name,
            `${path}.name`,
        ),

        brand: requireNullableString(
            bicycle.brand,
            `${path}.brand`,
        ),

        model: requireNullableString(
            bicycle.model,
            `${path}.model`,
        ),

        totalMileageM: requireNonNegativeInteger(
            bicycle.totalMileageM,
            `${path}.totalMileageM`,
        ),

        purchasedAt: requireNullableDate(
            bicycle.purchasedAt,
            `${path}.purchasedAt`,
        ),

        notes: requireNullableString(
            bicycle.notes,
            `${path}.notes`,
        ),

        createdAt: requireTimestamp(
            bicycle.createdAt,
            `${path}.createdAt`,
        ),

        updatedAt: requireTimestamp(
            bicycle.updatedAt,
            `${path}.updatedAt`,
        ),
    };
}