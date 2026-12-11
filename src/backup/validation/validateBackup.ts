import {
    BACKUP_FORMAT,
    BACKUP_FORMAT_VERSION,
} from '../types/backup';
import { BackupValidationErrorCode } from "./backupValidationError";
import {
    requireNonEmptyString,
    requireObject, requireObjectArray,
    requireTimestamp,
    UnknownObject
} from "@/backup/validation/fieldValidators";

import type {
    BackupData,
    BackupFileV1,
} from '../types/backup';

import {
    validateSettings,
} from './validateSettings';

import {
    validateBicycle,
} from './validateBicycle';

import {
    validateComponent,
} from './validateComponent';

import {
    validateReplacementRecord,
} from './validateReplacementRecord';

import {
    validateServiceRecord,
} from './validateServiceRecord';

import {
    validateExpense,
} from './validateExpense';

import {
    validateRelationships,
} from './validateRelationships';

export class BackupValidationError extends Error {
    constructor(
        public readonly code: BackupValidationErrorCode,
        message: string,
        public readonly path?: string,
    ) {
        super(message);

        this.name = 'BackupValidationError';
    }
}

export type ParsedBackupEnvelope = {
    format: typeof BACKUP_FORMAT;
    formatVersion: typeof BACKUP_FORMAT_VERSION;

    appVersion: string;
    createdAt: string;

    data: {
        settings: UnknownObject;
        bicycle: UnknownObject | null;

        components: UnknownObject[];
        replacementRecords: UnknownObject[];
        serviceRecords: UnknownObject[];
        expenses: UnknownObject[];
    };
};

export function parseBackupEnvelope(
    content: string,
): ParsedBackupEnvelope {
    let parsed: unknown;

    try {
        parsed = JSON.parse(content);
    } catch {
        throw new BackupValidationError(
            'invalid-json',
            'The backup does not contain valid JSON.',
        );
    }

    const root = requireObject(
        parsed,
        'backup',
    );

    if (root.format !== BACKUP_FORMAT) {
        throw new BackupValidationError(
            'invalid-format',
            'This is not a Bike Maintenance Log backup.',
            'format',
        );
    }

    if (
        typeof root.formatVersion !== 'number' ||
        !Number.isSafeInteger(root.formatVersion) ||
        root.formatVersion < 1
    ) {
        throw new BackupValidationError(
            'invalid-value',
            'Invalid backup format version.',
            'formatVersion',
        );
    }

    if (
        root.formatVersion !== BACKUP_FORMAT_VERSION
    ) {
        throw new BackupValidationError(
            'unsupported-version',
            'This backup format version is not supported.',
            'formatVersion',
        );
    }

    const appVersion =
        requireNonEmptyString(
            root.appVersion,
            'appVersion',
        );

    const createdAt =
        requireTimestamp(
            root.createdAt,
            'createdAt',
        );

    const data = requireObject(
        root.data,
        'data',
    );

    return {
        format: BACKUP_FORMAT,
        formatVersion: BACKUP_FORMAT_VERSION,

        appVersion,
        createdAt,

        data: {
            settings: requireObject(
                data.settings,
                'data.settings',
            ),

            bicycle: data.bicycle === null
                ? null
                : requireObject(
                    data.bicycle,
                    'data.bicycle',
                ),

            components: requireObjectArray(
                data.components,
                'data.components',
            ),

            replacementRecords: requireObjectArray(
                data.replacementRecords,
                'data.replacementRecords',
            ),

            serviceRecords: requireObjectArray(
                data.serviceRecords,
                'data.serviceRecords',
            ),

            expenses: requireObjectArray(
                data.expenses,
                'data.expenses',
            ),
        },
    };
}

export function validateBackup(
    content: string,
): BackupFileV1 {
    const envelope =
        parseBackupEnvelope(content);

    const data: BackupData = {
        settings: validateSettings(
            envelope.data.settings,
        ),

        bicycle: validateBicycle(
            envelope.data.bicycle,
        ),

        components: envelope.data.components.map(
            (component, index) =>
                validateComponent(
                    component,
                    `data.components[${index}]`,
                ),
        ),

        replacementRecords:
            envelope.data.replacementRecords.map(
                (record, index) =>
                    validateReplacementRecord(
                        record,
                        `data.replacementRecords[${index}]`,
                    ),
            ),

        serviceRecords:
            envelope.data.serviceRecords.map(
                (record, index) =>
                    validateServiceRecord(
                        record,
                        `data.serviceRecords[${index}]`,
                    ),
            ),

        expenses: envelope.data.expenses.map(
            (expense, index) =>
                validateExpense(
                    expense,
                    `data.expenses[${index}]`,
                ),
        ),
    };

    validateRelationships(data);

    return {
        format: envelope.format,
        formatVersion: envelope.formatVersion,

        appVersion: envelope.appVersion,
        createdAt: envelope.createdAt,

        data,
    };
}