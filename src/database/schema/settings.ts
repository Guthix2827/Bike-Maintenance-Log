import { sql } from 'drizzle-orm';

import {
    sqliteTable,
    integer,
    text,
    real,
    check,
} from 'drizzle-orm/sqlite-core';

import type {
    CurrencyCode,
} from '@/constants/currencies';

export const appSettings = sqliteTable(
    'app_settings',
    {
        id: integer('id')
            .primaryKey()
            .default(1),

        currency: text('currency')
            .$type<CurrencyCode>()
            .notNull(),

        onboardingCompleted: integer(
            'onboarding_completed',
            { mode: 'boolean' },
        )
            .notNull()
            .default(false),

        frontBrakesIntervalM: integer(
            'front_brakes_interval_m',
        ).notNull(),

        rearBrakesIntervalM: integer(
            'rear_brakes_interval_m',
        ).notNull(),

        frontWheelIntervalM: integer(
            'front_wheel_interval_m',
        ).notNull(),

        rearWheelIntervalM: integer(
            'rear_wheel_interval_m',
        ).notNull(),

        motorIntervalM: integer(
            'motor_interval_m',
        ).notNull(),

        warningPercent: real(
            'warning_percent',
        ).notNull(),

        createdAt: integer('created_at')
            .notNull(),

        updatedAt: integer('updated_at')
            .notNull(),
    },
    (table) => [
        check(
            'settings_singleton',
            sql`${table.id} = 1`,
        ),

        check(
            'settings_valid_onboarding',
            sql`${table.onboardingCompleted} IN (0, 1)`,
        ),

        check(
            'settings_positive_intervals',
            sql`
                ${table.frontBrakesIntervalM} > 0 AND
                ${table.rearBrakesIntervalM} > 0 AND
                ${table.frontWheelIntervalM} > 0 AND
                ${table.rearWheelIntervalM} > 0 AND
                ${table.motorIntervalM} > 0
            `,
        ),

        check(
            'settings_valid_warning_percent',
            sql`
                ${table.warningPercent} > 0 AND
                ${table.warningPercent} < 100
            `,
        ),
    ],
);

export type AppSettingsRow =
    typeof appSettings.$inferSelect;

export type NewAppSettingsRow =
    typeof appSettings.$inferInsert;