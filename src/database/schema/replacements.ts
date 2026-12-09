import { sql } from 'drizzle-orm';

import {
    sqliteTable,
    text,
    integer,
    index,
    check,
} from 'drizzle-orm/sqlite-core';

import { components } from './components';

import type {
    BikeComponent,
    InstallationMethod,
} from '@/types/garage';

export type ComponentSnapshot = {
    version: 1;
    component: BikeComponent;
};

export const replacementRecords = sqliteTable(
    'replacement_records',
    {
        id: text('id')
            .primaryKey()
            .notNull(),

        componentId: text('component_id')
            .notNull()
            .references(
                () => components.id,
                { onDelete: 'cascade' },
            ),

        previousComponent: text(
            'previous_component',
            { mode: 'json' },
        )
            .$type<ComponentSnapshot>()
            .notNull(),

        newComponent: text(
            'new_component',
            { mode: 'json' },
        )
            .$type<ComponentSnapshot>()
            .notNull(),

        replacedAt: text('replaced_at')
            .notNull(),

        replacedAtM: integer('replaced_at_m')
            .notNull(),

        method: text('method')
            .$type<InstallationMethod>()
            .notNull(),

        notes: text('notes'),

        createdAt: integer('created_at')
            .notNull(),
    },
    (table) => [
        index(
            'replacements_component_date_idx',
        ).on(
            table.componentId,
            table.replacedAt,
        ),

        check(
            'replacements_valid_mileage',
            sql`${table.replacedAtM} >= 0`,
        ),

        check(
            'replacements_valid_method',
            sql`${table.method} IN (
                'self',
                'professional'
            )`,
        ),

        check(
            'replacements_valid_previous_json',
            sql`json_valid(${table.previousComponent})`,
        ),

        check(
            'replacements_valid_new_json',
            sql`json_valid(${table.newComponent})`,
        ),
    ],
);

export type ReplacementRecordRow =
    typeof replacementRecords.$inferSelect;

export type NewReplacementRecordRow =
    typeof replacementRecords.$inferInsert;