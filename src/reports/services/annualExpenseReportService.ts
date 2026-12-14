import * as Print from 'expo-print';
import { Directory, File, Paths } from 'expo-file-system';
import { renderAnnualExpenseReport } from '@/reports/templates/annualExpenseReport';
import { applyAnnualReportPageLayout, PDF_CONTENT_WIDTH, PDF_CONTENT_HEIGHT } from '@/reports/services/pdfPageLayout';
import { createAnnualExpenseReportFilename } from '@/utils/reportFilename';
import type { AnnualExpenseReport } from '@/types/annualExpenseReport';
import { exportFile } from '@/utils/fileExport';
import type { FileExportResult } from '@/utils/fileExport.types';

const REPORT_CACHE_DIRECTORY = 'expense-reports';
let exportInProgress = false;

export type ReportExportResult = FileExportResult;

export function cleanupReportCache(): void {
    if (exportInProgress) {
        return;
    }

    try {
        const directory = new Directory(Paths.cache, REPORT_CACHE_DIRECTORY);

        if (directory.exists) {
            directory.delete();
        }
    } catch (error) {
        console.warn('Failed to clean report cache:', error);
    }
}

function deleteTemporaryFile(file: File | undefined): void {
    try {
        if (file?.exists) {
            file.delete();
        }
    } catch (error) {
        console.warn('Failed to delete temporary report:', error);
    }
}

export async function exportAnnualExpenseReport(report: AnnualExpenseReport): Promise<ReportExportResult> {
    if (exportInProgress) {
        throw new Error('A report export is already in progress.');
    }

    cleanupReportCache();
    exportInProgress = true;

    try {
        return await exportFile({
            mimeType: 'application/pdf',
            uti: 'com.adobe.pdf',
            generateContent: async () => {
                let temporaryFile: File | undefined;

                try {
                    const filename = createAnnualExpenseReportFilename();
                    const html = renderAnnualExpenseReport(report);
                    const result = await Print.printToFileAsync({
                        html,
                        width: Math.floor(PDF_CONTENT_WIDTH),
                        height: Math.floor(PDF_CONTENT_HEIGHT),
                        base64: false,
                    });
                    temporaryFile = new File(result.uri);

                    if (!temporaryFile.exists || temporaryFile.size <= 0) {
                        throw new Error('The generated PDF is empty or missing.');
                    }

                    const bytes = await applyAnnualReportPageLayout(await temporaryFile.bytes());

                    if (bytes.byteLength === 0) {
                        throw new Error('The final PDF contains no data.');
                    }

                    return { filename, bytes };
                } finally {
                    deleteTemporaryFile(temporaryFile);
                }
            },
        });
    } finally {
        exportInProgress = false;
        cleanupReportCache();
    }
}
