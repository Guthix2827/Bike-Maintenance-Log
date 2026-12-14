import Constants from 'expo-constants';
import { BACKUP_FORMAT, BACKUP_FORMAT_VERSION, type BackupFileV1 } from '../types/backup';
import { readBackupData } from '../repositories/backupRepository';
import { validateBackup } from '../validation/validateBackup';
import { MAX_BACKUP_SIZE_BYTES } from '@/backup/config';
import { exportFile } from '@/utils/fileExport';
import type { FileExportResult } from '@/utils/fileExport.types';

export type BackupExportResult = FileExportResult;

export function createBackupFilename(date: Date = new Date()): string {
    const timestamp = date.toISOString().slice(0, 19).replace('T', '_').replace(/:/g, '-');
    return `bike-maintenance-backup-${timestamp}.json`;
}

export function createBackup(date: Date = new Date()): BackupFileV1 {
    const appVersion = Constants.expoConfig?.version;

    if (!appVersion) {
        throw new Error('Application version is unavailable.');
    }

    return {
        format: BACKUP_FORMAT,
        formatVersion: BACKUP_FORMAT_VERSION,
        appVersion,
        createdAt: date.toISOString(),
        data: readBackupData(),
    };
}

export async function exportBackup(): Promise<BackupExportResult> {
    return exportFile({
        mimeType: 'application/json',
        uti: 'public.json',
        generateContent: async () => {
            const now = new Date();
            const backup = createBackup(now);
            const content = JSON.stringify(backup, null, 2);
            validateBackup(content);

            const bytes = new TextEncoder().encode(content);

            if (bytes.byteLength > MAX_BACKUP_SIZE_BYTES) {
                throw new Error('The generated backup exceeds the maximum supported size.');
            }

            return { filename: createBackupFilename(now), bytes };
        },
    });
}
