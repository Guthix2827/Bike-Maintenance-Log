export type LicenseFile = {
    filename: string;
    text: string;
};

export type LicenseEntry = {
    id: string;
    name: string;
    version: string;
    license: string;
    repositoryUrl: string | null;
    files: LicenseFile[];
};

export type LicenseRegistry = {
    application: LicenseEntry;
    dependencies: LicenseEntry[];
};