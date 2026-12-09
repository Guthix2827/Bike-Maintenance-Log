import { sql } from 'drizzle-orm';

import {
    sqliteTable,
    text,
    integer,
    index,
    check,
} from 'drizzle-orm/sqlite-core';

import { bicycles } from './bicycles';

import type {
    ServiceType,
    ServiceComponentId,
    InstallationMethod,
} from '@/types/garage';

export const serviceRecords = sqliteTable(
    'service_records',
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
            .$type<ServiceComponentId>()
            .notNull(),

        type: text('type')
            .$type<ServiceType>()
            .notNull(),

        description: text('description')
            .notNull(),

        servicedAt: text('serviced_at')
            .notNull(),

        servicedAtM: integer('serviced_at_m')
            .notNull(),

        method: text('method')
            .$type<InstallationMethod>()
            .notNull(),

        notes: text('notes'),

        createdAt: integer('created_at')
            .notNull(),

        updatedAt: integer('updated_at')
            .notNull(),
    },
    (table) => [
        index(
            'services_bicycle_date_idx',
        ).on(
            table.bicycleId,
            table.servicedAt,
        ),

        index(
            'services_bicycle_component_date_idx',
        ).on(
            table.bicycleId,
            table.componentType,
            table.servicedAt,
        ),

        check(
            'services_valid_type',
            sql`${table.type} IN (
                'repair',
                'maintenance'
            )`,
        ),

        check(
            'services_valid_component_type',
            sql`${table.componentType} IN (
                'front-brakes',
                'rear-brakes',
                'front-wheel',
                'rear-wheel',
                'motor',
                'battery',
                'general',
                'other'
            )`,
        ),

        check(
            'services_valid_description',
            sql`length(trim(${table.description})) > 0`,
        ),

        check(
            'services_valid_mileage',
            sql`${table.servicedAtM} >= 0`,
        ),

        check(
            'services_valid_method',
            sql`${table.method} IN (
                'self',
                'professional'
            )`,
        ),
    ],
);

export type ServiceRecordRow =
    typeof serviceRecords.$inferSelect;

export type NewServiceRecordRow =
    typeof serviceRecords.$inferInsert;