import { sql } from 'drizzle-orm';

import {
    sqliteTable,
    text,
    integer,
    index,
    check,
} from 'drizzle-orm/sqlite-core';

import type {
    ExpenseCategory,
    PaymentMethod,
} from '@/types/expense';

import type {
    CurrencyCode,
} from '@/constants/currencies';

export const expenses = sqliteTable(
    'expenses',
    {
        id: text('id')
            .primaryKey()
            .notNull(),

        description: text('description')
            .notNull(),

        category: text('category')
            .$type<ExpenseCategory>()
            .notNull(),

        amountMinor: integer('amount_minor')
            .notNull(),

        currency: text('currency')
            .$type<CurrencyCode>()
            .notNull(),

        date: text('date')
            .notNull(),

        supplier: text('supplier'),

        paymentMethod: text('payment_method')
            .$type<PaymentMethod>()
            .notNull(),

        notes: text('notes'),

        createdAt: integer('created_at')
            .notNull(),

        updatedAt: integer('updated_at')
            .notNull(),
    },
    (table) => [
        index(
            'expenses_date_created_idx',
        ).on(
            table.date,
            table.createdAt,
        ),

        check(
            'expenses_valid_amount',
            sql`
                ${table.amountMinor} > 0 AND
                ${table.amountMinor} <= 9007199254740991 AND
                typeof(${table.amountMinor}) = 'integer'
            `,
        ),

        check(
            'expenses_valid_description',
            sql`length(trim(${table.description})) > 0`,
        ),

        check(
            'expenses_valid_category',
            sql`${table.category} IN (
                'bicycle',
                'parts',
                'battery',
                'repair',
                'maintenance',
                'accessories',
                'other'
            )`,
        ),

        check(
            'expenses_valid_payment_method',
            sql`${table.paymentMethod} IN (
                'cash',
                'card',
                'bank-transfer',
                'other',
                'unspecified'
            )`,
        ),
    ],
);

export type ExpenseRow =
    typeof expenses.$inferSelect;

export type NewExpenseRow =
    typeof expenses.$inferInsert;