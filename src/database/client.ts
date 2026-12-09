import {
    openDatabaseSync,
    type SQLiteDatabase,
} from 'expo-sqlite';

import {
    drizzle,
    type ExpoSQLiteDatabase,
} from 'drizzle-orm/expo-sqlite';

import {
    developmentConfig,
} from '@/config/development';

import * as schema from './schema';

export const databaseName =
    developmentConfig.useMockData
        ? 'bike-maintenance-log.mock.db'
        : 'bike-maintenance-log.db';

export type Database =
    ExpoSQLiteDatabase<typeof schema>;

let sqliteConnection: SQLiteDatabase | null = null;

let database: Database | null = null;

export function getDatabase(): Database {
    if (database) {
        return database;
    }

    const connection =
        openDatabaseSync(databaseName);

    try {
        connection.execSync(`
            PRAGMA journal_mode = WAL;
            PRAGMA foreign_keys = ON;
        `);

        const instance = drizzle(connection, {
            schema,
        });

        sqliteConnection = connection;

        database = instance;

        return instance;
    } catch (error) {
        connection.closeSync();

        throw error;
    }
}

export function getSQLiteConnection(): SQLiteDatabase {
    getDatabase();

    if (!sqliteConnection) {
        throw new Error(
            'SQLite connection is unavailable.',
        );
    }

    return sqliteConnection;
}