import { encodeToBase64 } from 'pdf-lib';
import * as FileSystem from 'expo-file-system/legacy';
import type { FileExportOptions, FileExportResult } from './fileExport.types';

const SAF = FileSystem.StorageAccessFramework;
let exportInProgress = false;

export async function exportFile(options: FileExportOptions): Promise<FileExportResult> {
    if (exportInProgress) {
        throw new Error('A file export is already in progress.');
    }

    exportInProgress = true;

    let destinationUri: string | undefined;
    let saved = false;

    try {
        const permission = await SAF.requestDirectoryPermissionsAsync();

        if (!permission.granted) {
            return 'cancelled';
        }

        const { filename, bytes } = await options.generateContent();

        if (bytes.byteLength === 0) {
            throw new Error('The export file contains no data.');
        }

        const base64 = encodeToBase64(bytes);
        destinationUri = await SAF.createFileAsync(
            permission.directoryUri,
            filename.replace(/\.[^.]+$/, ''),
            options.mimeType,
        );
        await SAF.writeAsStringAsync(destinationUri, base64, { encoding: FileSystem.EncodingType.Base64 });

        const savedBase64 = await SAF.readAsStringAsync(destinationUri, { encoding: FileSystem.EncodingType.Base64 });

        if (savedBase64 !== base64) {
            throw new Error('The saved file failed integrity verification.');
        }

        saved = true;
        return 'saved';
    } finally {
        if (destinationUri && !saved) {
            try {
                await SAF.deleteAsync(destinationUri, { idempotent: true });
            } catch (error) {
                console.warn('Failed to remove incomplete export file:', error);
            }
        }

        exportInProgress = false;
    }
}

export function cleanupExportCache(): void {
    // Android exports directly to the selected destination.
}