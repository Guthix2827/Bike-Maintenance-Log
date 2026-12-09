import {
    type Expense,
    type ExpenseInput,
} from '@/types/expense';

import { getCurrencyConfig } from '@/config/currency';

import type {
    CurrencyCode,
} from '@/constants/currencies';

function createMockExpense(
    id: string,
    input: ExpenseInput,
    currency: CurrencyCode,
): Expense {
    const timestamp = `${input.date}T12:00:00.000Z`;

    const { decimalPlaces } =
        getCurrencyConfig(currency);

    return {
        ...input,

        amountMinor: Math.round(
            input.amountMinor / 100 *
            10 ** decimalPlaces,
        ),

        id,
        currency,

        source: {
            type: 'manual',
        },

        receiptUris: [],

        createdAt: timestamp,
        updatedAt: timestamp,
    };
}

export function createMockExpenses(
    currency: CurrencyCode,
): Expense[] {
    const create = (
        id: string,
        input: ExpenseInput,
    ): Expense => {
        return createMockExpense(
            id,
            input,
            currency,
        );
    };

    return [
        create('expense-001', {
            description: 'Front brake pads',
            category: 'parts',
            amountMinor: 8000,
            date: '2026-12-08',
            supplier: 'Local bicycle shop',
            paymentMethod: 'cash',
            notes: 'Replacement brake pads for the front wheel.',
        }),

        create('expense-002', {
            description: 'Rear wheel puncture repair',
            category: 'repair',
            amountMinor: 4000,
            date: '2026-12-04',
            supplier: 'Local bicycle shop',
            paymentMethod: 'cash',
        }),

        create('expense-003', {
            description: 'Heavy-duty bicycle lock',
            category: 'accessories',
            amountMinor: 12500,
            date: '2026-12-02',
            paymentMethod: 'card',
        }),

        create('expense-004', {
            description: 'Rear tire',
            category: 'parts',
            amountMinor: 18000,
            date: '2026-11-02',
            paymentMethod: 'card',
        }),

        create('expense-005', {
            description: 'Brake adjustment',
            category: 'maintenance',
            amountMinor: 6000,
            date: '2026-10-24',
            paymentMethod: 'cash',
        }),

        create('expense-006', {
            description: 'Spare 48V battery',
            category: 'battery',
            amountMinor: 160000,
            date: '2026-10-15',
            paymentMethod: 'bank-transfer',
            notes: 'Additional battery for longer delivery shifts.',
        }),

        create('expense-007', {
            description: 'Rear brake pads',
            category: 'parts',
            amountMinor: 7500,
            date: '2026-09-24',
            paymentMethod: 'cash',
        }),

        create('expense-008', {
            description: 'Waterproof phone holder',
            category: 'accessories',
            amountMinor: 9500,
            date: '2026-08-18',
            paymentMethod: 'card',
        }),

        create('expense-010', {
            description: 'Front tire',
            category: 'parts',
            amountMinor: 16000,
            date: '2026-06-15',
            paymentMethod: 'card',
        }),

        create('expense-011', {
            description: 'Bicycle transportation',
            category: 'other',
            amountMinor: 5000,
            date: '2026-04-20',
            paymentMethod: 'cash',
        }),

        create('expense-012', {
            description: 'Electric bicycle purchase',
            category: 'bicycle',
            amountMinor: 450000,
            date: '2026-03-10',
            paymentMethod: 'bank-transfer',
        }),

        create('expense-013', {
            description: 'Bicycle helmet',
            category: 'accessories',
            amountMinor: 22000,
            date: '2025-12-18',
            paymentMethod: 'card',
        }),

        create('expense-014', {
            description: 'Portable bicycle pump',
            category: 'accessories',
            amountMinor: 8500,
            date: '2025-11-10',
            paymentMethod: 'card',
        }),
    ];
}