import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import type { FileExportOptions, FileExportResult } from './fileExport.types';

const EXPORT_CACHE_DIRECTORY = 'ios-exports';
let exportInProgress = false;

export async function exportFile(options: FileExportOptions): Promise<FileExportResult> {
    if (exportInProgress) {
        throw new Error('A file export is already in progress.');
    }

    cleanupExportCache();
    exportInProgress = true;

    try {
        cleanupExportCache();

        if (!(await Sharing.isAvailableAsync())) {
            throw new Error('File sharing is unavailable.');
        }

        const { filename, bytes } = await options.generateContent();

        if (bytes.byteLength === 0) {
            throw new Error('The export file contains no data.');
        }

        const directory = new Directory(Paths.cache, EXPORT_CACHE_DIRECTORY);
        directory.create({ intermediates: true, idempotent: true });

        const file = new File(directory, filename);
        file.create({ overwrite: true });
        file.write(bytes);

        if (!file.exists || file.size !== bytes.byteLength) {
            throw new Error('The temporary export file failed verification.');
        }

        await Sharing.shareAsync(file.uri, { mimeType: options.mimeType, UTI: options.uti });
        return 'shared';
    } finally {
        exportInProgress = false;
        cleanupExportCache();
    }
}

export function cleanupExportCache(): void {
    if (exportInProgress) {
        return;
    }

    try {
        const directory = new Directory(Paths.cache, EXPORT_CACHE_DIRECTORY);

        if (directory.exists) {
            directory.delete();
        }
    } catch (error) {
        console.warn('Failed to clean export cache:', error);
    }
}