import {
    isValidCurrencyCode,
    type CurrencyCode,
} from '@/constants/currencies';

import {
    BackupValidationError,
} from './backupValidationError';

export type UnknownObject = Record<string, unknown>;

export function requireObject(
    value: unknown,
    path: string,
): UnknownObject {
    if (
        typeof value !== 'object' ||
        value === null ||
        Array.isArray(value)
    ) {
        throw new BackupValidationError(
            'invalid-structure',
            'Expected an object.',
            path,
        );
    }

    return value as UnknownObject;
}

export function requireObjectArray(
    value: unknown,
    path: string,
): UnknownObject[] {
    if (!Array.isArray(value)) {
        throw new BackupValidationError(
            'invalid-structure',
            'Expected an array.',
            path,
        );
    }

    return value.map((item, index) =>
        requireObject(
            item,
            `${path}[${index}]`,
        ),
    );
}

export function requireNonEmptyString(
    value: unknown,
    path: string,
): string {
    if (
        typeof value !== 'string' ||
        value.trim().length === 0
    ) {
        throw new BackupValidationError(
            'invalid-value',
            'Expected a non-empty string.',
            path,
        );
    }

    return value;
}

export function requireNullableString(
    value: unknown,
    path: string,
): string | null {
    if (value === null) {
        return null;
    }

    if (typeof value !== 'string') {
        throw new BackupValidationError(
            'invalid-value',
            'Expected a string or null.',
            path,
        );
    }

    return value;
}

export function requireBoolean(
    value: unknown,
    path: string,
): boolean {
    if (typeof value !== 'boolean') {
        throw new BackupValidationError(
            'invalid-value',
            'Expected a boolean.',
            path,
        );
    }

    return value;
}

export function requireNonNegativeInteger(
    value: unknown,
    path: string,
): number {
    if (
        typeof value !== 'number' ||
        !Number.isSafeInteger(value) ||
        value < 0
    ) {
        throw new BackupValidationError(
            'invalid-value',
            'Expected a non-negative safe integer.',
            path,
        );
    }

    return value;
}

export function requirePositiveInteger(
    value: unknown,
    path: string,
): number {
    const number =
        requireNonNegativeInteger(value, path);

    if (number === 0) {
        throw new BackupValidationError(
            'invalid-value',
            'Expected a positive integer.',
            path,
        );
    }

    return number;
}

export function requireNullableNonNegativeInteger(
    value: unknown,
    path: string,
): number | null {
    return value === null
        ? null
        : requireNonNegativeInteger(value, path);
}

export function requirePositiveNumber(
    value: unknown,
    path: string,
): number {
    if (
        typeof value !== 'number' ||
        !Number.isFinite(value) ||
        value <= 0
    ) {
        throw new BackupValidationError(
            'invalid-value',
            'Expected a positive finite number.',
            path,
        );
    }

    return value;
}

export function requireNullablePositiveNumber(
    value: unknown,
    path: string,
): number | null {
    return value === null
        ? null
        : requirePositiveNumber(value, path);
}

export function requireCurrency(
    value: unknown,
    path: string,
): CurrencyCode {
    if (!isValidCurrencyCode(value)) {
        throw new BackupValidationError(
            'invalid-value',
            'Unsupported currency.',
            path,
        );
    }

    return value;
}

export function requireEnum<T extends string>(
    value: unknown,
    allowedValues: readonly T[],
    path: string,
): T {
    const matched = allowedValues.find(
        (allowed) => allowed === value,
    );

    if (matched === undefined) {
        throw new BackupValidationError(
            'invalid-value',
            'Unsupported value.',
            path,
        );
    }

    return matched;
}

export function requireTimestamp(
    value: unknown,
    path: string,
): string {
    const timestamp =
        requireNonEmptyString(value, path);

    const date = new Date(timestamp);

    if (
        !Number.isFinite(date.getTime()) ||
        date.toISOString() !== timestamp
    ) {
        throw new BackupValidationError(
            'invalid-value',
            'Expected a valid ISO timestamp.',
            path,
        );
    }

    return timestamp;
}

export function requireDate(
    value: unknown,
    path: string,
): string {
    if (
        typeof value !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        throw new BackupValidationError(
            'invalid-value',
            'Expected a date in YYYY-MM-DD format.',
            path,
        );
    }

    const date = new Date(
        `${value}T00:00:00.000Z`,
    );

    if (
        !Number.isFinite(date.getTime()) ||
        date.toISOString().slice(0, 10) !== value
    ) {
        throw new BackupValidationError(
            'invalid-value',
            'Invalid calendar date.',
            path,
        );
    }

    return value;
}

export function requireNullableDate(
    value: unknown,
    path: string,
): string | null {
    return value === null
        ? null
        : requireDate(value, path);
}