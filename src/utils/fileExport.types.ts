export type FileExportResult = 'saved' | 'cancelled' | 'shared';

export type FileExportContent = { filename: string; bytes: Uint8Array };

export type FileExportOptions = { mimeType: string; uti: string; generateContent: () => Promise<FileExportContent> };
