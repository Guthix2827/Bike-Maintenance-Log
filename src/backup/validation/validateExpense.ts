import type {
    ExpenseCategory,
    PaymentMethod,
} from '@/types/expense';

import type {
    BackupExpense,
} from '../types/backup';

import {
    requireObject,
    requireNonEmptyString,
    requireNullableString,
    requirePositiveInteger,
    requireCurrency,
    requireEnum,
    requireDate,
    requireTimestamp,
} from './fieldValidators';

const BACKUP_EXPENSE_CATEGORIES = [
    'bicycle',
    'parts',
    'battery',
    'repair',
    'maintenance',
    'accessories',
    'other',
] as const satisfies readonly ExpenseCategory[];

const BACKUP_PAYMENT_METHODS = [
    'cash',
    'card',
    'bank-transfer',
    'other',
    'unspecified',
] as const satisfies readonly PaymentMethod[];

export function validateExpense(
    value: unknown,
    path: string,
): BackupExpense {
    const expense =
        requireObject(value, path);

    return {
        id: requireNonEmptyString(
            expense.id,
            `${path}.id`,
        ),

        description: requireNonEmptyString(
            expense.description,
            `${path}.description`,
        ),

        category: requireEnum(
            expense.category,
            BACKUP_EXPENSE_CATEGORIES,
            `${path}.category`,
        ),

        amountMinor: requirePositiveInteger(
            expense.amountMinor,
            `${path}.amountMinor`,
        ),

        currency: requireCurrency(
            expense.currency,
            `${path}.currency`,
        ),

        date: requireDate(
            expense.date,
            `${path}.date`,
        ),

        supplier: requireNullableString(
            expense.supplier,
            `${path}.supplier`,
        ),

        paymentMethod: requireEnum(
            expense.paymentMethod,
            BACKUP_PAYMENT_METHODS,
            `${path}.paymentMethod`,
        ),

        notes: requireNullableString(
            expense.notes,
            `${path}.notes`,
        ),

        createdAt: requireTimestamp(
            expense.createdAt,
            `${path}.createdAt`,
        ),

        updatedAt: requireTimestamp(
            expense.updatedAt,
            `${path}.updatedAt`,
        ),
    };
}