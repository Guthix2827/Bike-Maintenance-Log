import {
    sqliteTable,
    text,
    integer,
} from 'drizzle-orm/sqlite-core';

export const developmentSeeds = sqliteTable(
    'development_seeds',
    {
        key: text('key')
            .primaryKey()
            .notNull(),

        seededAt: integer('seeded_at')
            .notNull(),
    },
);

export type DevelopmentSeedRow =
    typeof developmentSeeds.$inferSelect;

export type NewDevelopmentSeedRow =
    typeof developmentSeeds.$inferInsert;