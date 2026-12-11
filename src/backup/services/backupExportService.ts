import Constants from 'expo-constants';

import {
    Directory,
    File,
    Paths,
} from 'expo-file-system';

import {
    BACKUP_FORMAT,
    BACKUP_FORMAT_VERSION,
    type BackupFileV1,
} from '../types/backup';

import {
    readBackupData,
} from '../repositories/backupRepository';

import * as FileSystem from 'expo-file-system/legacy';

import {
    Platform,
} from 'react-native';

import {
    validateBackup,
} from '../validation/validateBackup';
import {MAX_BACKUP_SIZE_BYTES} from "@/backup/config";

const BACKUP_CACHE_DIRECTORY = 'backups';

const SAF =
    FileSystem.StorageAccessFramework;

let exportInProgress = false;

export type BackupExportResult =
    | 'saved'
    | 'cancelled';

export function createBackupFilename(
    date: Date = new Date(),
): string {
    const timestamp = date
        .toISOString()
        .slice(0, 19)
        .replace('T', '_')
        .replace(/:/g, '-');

    return `bike-maintenance-backup-${timestamp}.json`;
}

export function createBackup(
    date: Date = new Date(),
): BackupFileV1 {
    const appVersion =
        Constants.expoConfig?.version;

    if (!appVersion) {
        throw new Error(
            'Application version is unavailable.',
        );
    }

    return {
        format: BACKUP_FORMAT,
        formatVersion: BACKUP_FORMAT_VERSION,

        appVersion,
        createdAt: date.toISOString(),

        data: readBackupData(),
    };
}

export function createBackupFile(): File {
    const now = new Date();

    const backup = createBackup(now);

    const filename =
        createBackupFilename(now);

    const content =
        JSON.stringify(backup, null, 2);

    const directory = new Directory(
        Paths.cache,
        BACKUP_CACHE_DIRECTORY,
    );

    directory.create({
        intermediates: true,
        idempotent: true,
    });

    const file = new File(
        directory,
        filename,
    );

    try {
        file.create({
            overwrite: true,
        });

        file.write(content);

        if (!file.exists || file.size <= 0) {
            throw new Error(
                'The generated backup is empty or missing.',
            );
        }

        return file;
    } catch (error) {
        deleteTemporaryBackup(file);

        throw error;
    }
}

export function deleteTemporaryBackup(
    file: File,
): void {
    try {
        if (file.exists) {
            file.delete();
        }
    } catch (error) {
        console.warn(
            'Failed to delete temporary backup:',
            error,
        );
    }
}

export async function exportBackup():
    Promise<BackupExportResult> {
    if (exportInProgress) {
        throw new Error(
            'A backup export is already in progress.',
        );
    }

    if (Platform.OS !== 'android') {
        throw new Error(
            'Direct backup saving is currently supported on Android only.',
        );
    }

    exportInProgress = true;

    let destinationUri: string | undefined;
    let saved = false;

    try {
        // Select the destination directory first.

        const permission =
            await SAF.requestDirectoryPermissionsAsync();

        if (!permission.granted) {
            return 'cancelled';
        }

        // Generate a consistent database snapshot.

        const now = new Date();

        const backup = createBackup(now);

        const filename =
            createBackupFilename(now);

        const content = JSON.stringify(
            backup,
            null,
            2,
        );

        // Ensure the generated backup can be imported.

        validateBackup(content);

        const contentSize =
            new TextEncoder().encode(content).byteLength;

        if (contentSize > MAX_BACKUP_SIZE_BYTES) {
            throw new Error(
                'The generated backup exceeds the maximum supported size.',
            );
        }

        // Create the destination JSON document.

        destinationUri =
            await SAF.createFileAsync(
                permission.directoryUri,
                filename.replace(/\.json$/i, ''),
                'application/json',
            );

        // Write the backup directly from memory.

        await SAF.writeAsStringAsync(
            destinationUri,
            content,
            {
                encoding:
                FileSystem.EncodingType.UTF8,
            },
        );

        // Verify the saved content.

        const savedContent =
            await SAF.readAsStringAsync(
                destinationUri,
                {
                    encoding:
                    FileSystem.EncodingType.UTF8,
                },
            );

        if (savedContent !== content) {
            throw new Error(
                'The saved backup failed integrity verification.',
            );
        }

        saved = true;

        return 'saved';
    } finally {
        // Remove incomplete or invalid destination files.
        if (destinationUri && !saved) {
            try {
                await SAF.deleteAsync(
                    destinationUri,
                    {
                        idempotent: true,
                    },
                );
            } catch (error) {
                console.warn(
                    'Failed to remove incomplete backup:',
                    error,
                );
            }
        }

        exportInProgress = false;
    }
}