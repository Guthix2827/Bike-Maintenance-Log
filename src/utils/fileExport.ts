import type { FileExportOptions, FileExportResult } from './fileExport.types';

export async function exportFile(_options: FileExportOptions): Promise<FileExportResult> {
    throw new Error('File export is unsupported on this platform.');
}

export function cleanupExportCache(): void {
    // No export cache on unsupported platforms.
}
