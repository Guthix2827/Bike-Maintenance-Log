import { sql } from 'drizzle-orm';

import {
    sqliteTable,
    text,
    integer,
    check,
} from 'drizzle-orm/sqlite-core';

export const bicycles = sqliteTable(
    'bicycles',
    {
        id: text('id')
            .primaryKey()
            .notNull(),

        name: text('name')
            .notNull(),

        brand: text('brand'),

        model: text('model'),

        totalMileageM: integer(
            'total_mileage_m',
        )
            .notNull()
            .default(0),

        purchasedAt: text('purchased_at'),

        notes: text('notes'),

        createdAt: integer('created_at')
            .notNull(),

        updatedAt: integer('updated_at')
            .notNull(),
    },
    (table) => [
        check(
            'bicycles_valid_name',
            sql`length(trim(${table.name})) > 0`,
        ),

        check(
            'bicycles_valid_mileage',
            sql`${table.totalMileageM} >= 0`,
        ),
    ],
);

export type BicycleRow =
    typeof bicycles.$inferSelect;

export type NewBicycleRow =
    typeof bicycles.$inferInsert;