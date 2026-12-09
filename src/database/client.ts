import { openDatabaseSync } from 'expo-sqlite';

import { drizzle } from 'drizzle-orm/expo-sqlite';

import { developmentConfig } from '@/config/development';

import * as schema from './schema';

export const databaseName =
    developmentConfig.useMockData
        ? 'bike-maintenance-log.mock.db'
        : 'bike-maintenance-log.db';

export const sqlite = openDatabaseSync(
    databaseName,
);

sqlite.execSync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
`);

export const db = drizzle(sqlite, {
    schema,
});

export type Database = typeof db;