
import type { CurrencyCode } from '@/constants/currencies';

import type {
    ComponentId,
    InstallationMethod,
    ServiceComponentId,
    ServiceType,
} from '@/types/garage';

import type {
    ExpenseCategory,
    PaymentMethod,
} from '@/types/expense';

export const BACKUP_FORMAT = 'bike-maintenance-log';

export const BACKUP_FORMAT_VERSION = 1;

export type BackupTimestamp = string;

// Distances are stored as integer meters.
// Monetary values are stored in integer minor units.

export type BackupSettings = {
    currency: CurrencyCode;
    onboardingCompleted: boolean;

    reminderIntervalsM: {
        'front-brakes': number;
        'rear-brakes': number;
        'front-wheel': number;
        'rear-wheel': number;
        motor: number;
    };

    warningPercent: number;

    createdAt: BackupTimestamp;
    updatedAt: BackupTimestamp;
};

export type BackupBicycle = {
    id: string;
    name: string;

    brand: string | null;
    model: string | null;

    totalMileageM: number;

    purchasedAt: string | null;
    notes: string | null;

    createdAt: BackupTimestamp;
    updatedAt: BackupTimestamp;
};

export type BackupComponentData = {
    name: string;

    installedAt: string | null;
    installedAtM: number | null;

    brand: string | null;
    model: string | null;
    notes: string | null;

    voltage: number | null;
    capacityAh: number | null;
};

export type BackupComponent = BackupComponentData & {
    id: string;
    bicycleId: string;
    componentType: ComponentId;

    createdAt: BackupTimestamp;
    updatedAt: BackupTimestamp;
};

export type BackupComponentSnapshot = {
    version: 1;

    component: {
        id: ComponentId;
        name: string;

        installedAt: string | null;
        installedAtM: number | null;

        brand: string | null;
        model: string | null;
        notes: string | null;

        voltage: number | null;
        capacityAh: number | null;
    };
};

export type BackupReplacementRecord = {
    id: string;
    componentId: string;

    previousComponent: BackupComponentSnapshot;
    newComponent: BackupComponentSnapshot;

    replacedAt: string;
    replacedAtM: number;

    method: InstallationMethod;
    notes: string | null;

    createdAt: BackupTimestamp;
};

export type BackupServiceRecord = {
    id: string;
    bicycleId: string;

    componentType: ServiceComponentId;
    type: ServiceType;

    description: string;

    servicedAt: string;
    servicedAtM: number;

    method: InstallationMethod;
    notes: string | null;

    createdAt: BackupTimestamp;
    updatedAt: BackupTimestamp;
};

export type BackupExpense = {
    id: string;

    description: string;
    category: ExpenseCategory;

    amountMinor: number;
    currency: CurrencyCode;

    date: string;

    supplier: string | null;
    paymentMethod: PaymentMethod;
    notes: string | null;

    createdAt: BackupTimestamp;
    updatedAt: BackupTimestamp;
};

export type BackupData = {
    settings: BackupSettings;
    bicycle: BackupBicycle | null;

    components: BackupComponent[];
    replacementRecords: BackupReplacementRecord[];
    serviceRecords: BackupServiceRecord[];
    expenses: BackupExpense[];
};

export type BackupFileV1 = {
    format: typeof BACKUP_FORMAT;
    formatVersion: typeof BACKUP_FORMAT_VERSION;

    appVersion: string;
    createdAt: BackupTimestamp;

    data: BackupData;
};

export type BackupPreview = {
    filename: string;
    fileSizeBytes: number;

    appVersion: string;
    formatVersion: number;
    createdAt: BackupTimestamp;

    currency: CurrencyCode;
    onboardingCompleted: boolean;

    bicycleName: string | null;
    bicycleMileageM: number | null;

    counts: {
        components: number;
        replacementRecords: number;
        serviceRecords: number;
        expenses: number;
    };
};

export type PreparedBackup = {
    readonly content: string;
    readonly preview: BackupPreview;
};

export type BackupPreparationResult =
    | {
    status: 'cancelled';
}
    | {
    status: 'ready';
    backup: PreparedBackup;
};