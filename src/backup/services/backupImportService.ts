import * as DocumentPicker from 'expo-document-picker';

import {
    File,
} from 'expo-file-system';

import type {
    BackupFileV1,
    BackupPreview,
    PreparedBackup,
    BackupPreparationResult,
} from '../types/backup';

import {
    validateBackup,
} from '../validation/validateBackup';

import {
    restoreBackupData,
} from '../repositories/backupRepository';
import { MAX_BACKUP_SIZE_BYTES } from "../config";

export type BackupImportErrorCode =
    | 'file-unavailable'
    | 'file-empty'
    | 'file-too-large'
    | 'file-read-failed'
    | 'import-in-progress';

export class BackupImportError extends Error {
    constructor(
        public readonly code: BackupImportErrorCode,
        message: string,
    ) {
        super(message);

        this.name = 'BackupImportError';
    }
}

let preparationInProgress = false;

function validateFileSize(
    size: number,
): void {
    if (
        !Number.isSafeInteger(size) ||
        size < 0
    ) {
        throw new BackupImportError(
            'file-unavailable',
            'Unable to determine backup file size.',
        );
    }

    if (size === 0) {
        throw new BackupImportError(
            'file-empty',
            'The selected backup file is empty.',
        );
    }

    if (size > MAX_BACKUP_SIZE_BYTES) {
        throw new BackupImportError(
            'file-too-large',
            'The selected backup exceeds the maximum supported size.',
        );
    }
}

function createBackupPreview(
    backup: BackupFileV1,
    filename: string,
    fileSizeBytes: number,
): BackupPreview {
    const { data } = backup;

    return {
        filename,
        fileSizeBytes,

        appVersion: backup.appVersion,
        formatVersion: backup.formatVersion,
        createdAt: backup.createdAt,

        currency: data.settings.currency,

        onboardingCompleted:
        data.settings.onboardingCompleted,

        bicycleName:
            data.bicycle?.name ?? null,

        bicycleMileageM:
            data.bicycle?.totalMileageM ?? null,

        counts: {
            components:
            data.components.length,

            replacementRecords:
            data.replacementRecords.length,

            serviceRecords:
            data.serviceRecords.length,

            expenses:
            data.expenses.length,
        },
    };
}

function deleteTemporaryImport(
    file: File | undefined,
): void {
    try {
        if (file?.exists) {
            file.delete();
        }
    } catch (error) {
        console.warn(
            'Failed to remove temporary backup:',
            error,
        );
    }
}

export async function prepareBackupImport():
    Promise<BackupPreparationResult> {
    if (preparationInProgress) {
        throw new BackupImportError(
            'import-in-progress',
            'A backup import is already in progress.',
        );
    }

    preparationInProgress = true;

    let temporaryFile: File | undefined;

    try {
        const result =
            await DocumentPicker.getDocumentAsync({
                type: [
                    'application/json',
                    'text/plain',
                    'application/octet-stream',
                ],

                multiple: false,

                copyToCacheDirectory: true,
            });

        if (result.canceled) {
            return {
                status: 'cancelled',
            };
        }

        const asset = result.assets[0];

        if (!asset) {
            throw new BackupImportError(
                'file-unavailable',
                'No backup file was selected.',
            );
        }

        temporaryFile = new File(asset.uri);

        if (asset.size !== undefined) {
            validateFileSize(asset.size);
        }

        if (!temporaryFile.exists) {
            throw new BackupImportError(
                'file-unavailable',
                'The selected backup file is unavailable.',
            );
        }

        const fileSizeBytes =
            temporaryFile.size;

        validateFileSize(fileSizeBytes);

        let content: string;

        try {
            content = await temporaryFile.text();
        } catch {
            throw new BackupImportError(
                'file-read-failed',
                'Unable to read the selected backup file.',
            );
        }

        const backup =
            validateBackup(content);

        return {
            status: 'ready',

            backup: {
                content,

                preview: createBackupPreview(
                    backup,
                    asset.name,
                    fileSizeBytes,
                ),
            },
        };
    } finally {
        deleteTemporaryImport(
            temporaryFile,
        );

        preparationInProgress = false;
    }
}

export function restorePreparedBackup(
    backup: PreparedBackup,
): void {
    restoreBackupData(
        backup.content,
    );
}