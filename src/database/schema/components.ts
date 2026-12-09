import { sql } from 'drizzle-orm';

import {
    sqliteTable,
    text,
    integer,
    real,
    uniqueIndex,
    check,
} from 'drizzle-orm/sqlite-core';

import { bicycles } from './bicycles';

import type {
    ComponentId,
} from '@/types/garage';

export const components = sqliteTable(
    'components',
    {
        id: text('id')
            .primaryKey()
            .notNull(),

        bicycleId: text('bicycle_id')
            .notNull()
            .references(
                () => bicycles.id,
                { onDelete: 'cascade' },
            ),

        componentType: text('component_type')
            .$type<ComponentId>()
            .notNull(),

        name: text('name')
            .notNull(),

        installedAt: text('installed_at'),

        installedAtM: integer(
            'installed_at_m',
        ),

        brand: text('brand'),

        model: text('model'),

        notes: text('notes'),

        voltage: real('voltage'),

        capacityAh: real('capacity_ah'),

        createdAt: integer('created_at')
            .notNull(),

        updatedAt: integer('updated_at')
            .notNull(),
    },
    (table) => [
        uniqueIndex(
            'components_bicycle_type_unique',
        ).on(
            table.bicycleId,
            table.componentType,
        ),

        check(
            'components_valid_type',
            sql`${table.componentType} IN (
                'front-brakes',
                'rear-brakes',
                'front-wheel',
                'rear-wheel',
                'motor',
                'battery'
            )`,
        ),

        check(
            'components_valid_name',
            sql`length(trim(${table.name})) > 0`,
        ),

        check(
            'components_valid_mileage',
            sql`
                ${table.installedAtM} IS NULL OR
                ${table.installedAtM} >= 0
            `,
        ),

        check(
            'components_valid_voltage',
            sql`
                ${table.voltage} IS NULL OR
                ${table.voltage} > 0
            `,
        ),

        check(
            'components_valid_capacity',
            sql`
                ${table.capacityAh} IS NULL OR
                ${table.capacityAh} > 0
            `,
        ),

        check(
            'components_battery_specs_only',
            sql`
                ${table.componentType} = 'battery' OR
                (
                    ${table.voltage} IS NULL AND
                    ${table.capacityAh} IS NULL
                )
            `,
        ),
    ],
);

export type ComponentRow =
    typeof components.$inferSelect;

export type NewComponentRow =
    typeof components.$inferInsert;