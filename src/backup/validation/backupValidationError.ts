export type BackupValidationErrorCode =
    | 'invalid-json'
    | 'invalid-format'
    | 'unsupported-version'
    | 'invalid-structure'
    | 'invalid-value'
    | 'invalid-relationship';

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
