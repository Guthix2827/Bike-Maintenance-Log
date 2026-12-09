import { encodeToBase64 } from 'pdf-lib';
import * as Print from 'expo-print';

import {
    Directory,
    File,
    Paths,
} from 'expo-file-system';

import * as FileSystem from 'expo-file-system/legacy';

import { Platform } from 'react-native';

import {
    renderAnnualExpenseReport,
} from '@/reports/templates/annualExpenseReport';

import {
    applyAnnualReportPageLayout,
    PDF_CONTENT_WIDTH,
    PDF_CONTENT_HEIGHT,
} from '@/reports/services/pdfPageLayout';

import {
    createAnnualExpenseReportFilename,
} from '@/utils/reportFilename';

import type {
    AnnualExpenseReport,
} from '@/types/annualExpenseReport';

const REPORT_CACHE_DIRECTORY = 'expense-reports';

const SAF = FileSystem.StorageAccessFramework;

let exportInProgress = false;

export type ReportExportResult =
    | 'saved'
    | 'cancelled';

export function cleanupReportCache(): void {
    if (exportInProgress) {
        return;
    }

    try {
        const directory = new Directory(
            Paths.cache,
            REPORT_CACHE_DIRECTORY,
        );

        if (directory.exists) {
            directory.delete();
        }
    } catch (error) {
        console.warn(
            'Failed to clean report cache:',
            error,
        );
    }
}

function deleteTemporaryFile(
    file: File | undefined,
): void {
    try {
        if (file?.exists) {
            file.delete();
        }
    } catch (error) {
        console.warn(
            'Failed to delete temporary report:',
            error,
        );
    }
}

export async function exportAnnualExpenseReport(
    report: AnnualExpenseReport,
): Promise<ReportExportResult> {
    if (exportInProgress) {
        throw new Error(
            'A report export is already in progress.',
        );
    }

    if (Platform.OS !== 'android') {
        throw new Error(
            'Direct PDF saving is currently supported on Android only.',
        );
    }

    cleanupReportCache();

    exportInProgress = true;

    let temporaryFile: File | undefined;
    let destinationUri: string | undefined;
    let saved = false;

    try {
        // Ask for a destination before generating anything.
        const permission =
            await SAF.requestDirectoryPermissionsAsync();

        if (!permission.granted) {
            return 'cancelled';
        }

        const filename =
            createAnnualExpenseReportFilename();

        const html =
            renderAnnualExpenseReport(report);

        const result =
            await Print.printToFileAsync({
                html,
                width: Math.floor(PDF_CONTENT_WIDTH),
                height: Math.floor(PDF_CONTENT_HEIGHT),
                base64: false,
            });

        temporaryFile = new File(
            result.uri,
        );

        if (
            !temporaryFile.exists ||
            temporaryFile.size <= 0
        ) {
            throw new Error(
                'The generated PDF is empty or missing.',
            );
        }

        const sourceBytes =
            await temporaryFile.bytes();

        const finalBytes =
            await applyAnnualReportPageLayout(
                sourceBytes,
            );

        if (finalBytes.byteLength === 0) {
            throw new Error(
                'The final PDF contains no data.',
            );
        }

        // The original PDF is no longer needed.
        deleteTemporaryFile(temporaryFile);

        // Encode the finished PDF directly from memory.
        const base64 = encodeToBase64(finalBytes);

        // Create the document in the selected directory.
        destinationUri =
            await SAF.createFileAsync(
                permission.directoryUri,
                filename.replace(/\.pdf$/i, ''),
                'application/pdf',
            );

        await SAF.writeAsStringAsync(
            destinationUri,
            base64,
            {
                encoding: FileSystem.EncodingType.Base64,
            },
        );

        // Verify the saved document before reporting success.
        const savedBase64 =
            await SAF.readAsStringAsync(
                destinationUri,
                {
                    encoding: FileSystem.EncodingType.Base64,
                },
            );

        if (savedBase64 !== base64) {
            throw new Error(
                'The saved PDF failed integrity verification.',
            );
        }

        saved = true;

        return 'saved';
    } finally {
        // Remove incomplete destination files.
        if (destinationUri && !saved) {
            try {
                await SAF.deleteAsync(
                    destinationUri,
                    { idempotent: true },
                );
            } catch (error) {
                console.warn(
                    'Failed to remove incomplete PDF:',
                    error,
                );
            }
        }

        // Always attempt to remove the intermediate PDF.
        deleteTemporaryFile(temporaryFile);

        exportInProgress = false;

        cleanupReportCache();
    }
}
