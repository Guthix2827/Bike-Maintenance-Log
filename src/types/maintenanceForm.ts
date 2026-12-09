import type {
    MaintenanceComponentId,
} from '@/config/maintenance';

import type {
    MaintenanceSettings,
} from '@/types/settings';

export const MAINTENANCE_COMPONENT_FIELDS: {
    id: MaintenanceComponentId;
    label: string;
}[] = [
    {
        id: 'front-brakes',
        label: 'Front brakes',
    },
    {
        id: 'rear-brakes',
        label: 'Rear brakes',
    },
    {
        id: 'front-wheel',
        label: 'Front wheel',
    },
    {
        id: 'rear-wheel',
        label: 'Rear wheel',
    },
    {
        id: 'motor',
        label: 'Motor',
    },
];

export type MaintenanceFormValues = {
    reminderIntervals: Record<
        MaintenanceComponentId,
        string
    >;

    warningPercent: string;
};

export function toMaintenanceFormValues(
    settings: MaintenanceSettings,
): MaintenanceFormValues {
    return {
        reminderIntervals: {
            'front-brakes': String(
                settings.reminderIntervals['front-brakes'],
            ),

            'rear-brakes': String(
                settings.reminderIntervals['rear-brakes'],
            ),

            'front-wheel': String(
                settings.reminderIntervals['front-wheel'],
            ),

            'rear-wheel': String(
                settings.reminderIntervals['rear-wheel'],
            ),

            motor: String(
                settings.reminderIntervals.motor,
            ),
        },

        warningPercent: String(
            settings.warningPercent,
        ),
    };
}

function parseNumber(value: string): number {
    const normalized = value
        .trim()
        .replace(',', '.');

    if (!/^\d+(\.\d+)?$/.test(normalized)) {
        return NaN;
    }

    return Number(normalized);
}

export function parseMaintenanceFormValues(
    values: MaintenanceFormValues,
): MaintenanceSettings {
    return {
        reminderIntervals: {
            'front-brakes': parseNumber(
                values.reminderIntervals['front-brakes'],
            ),

            'rear-brakes': parseNumber(
                values.reminderIntervals['rear-brakes'],
            ),

            'front-wheel': parseNumber(
                values.reminderIntervals['front-wheel'],
            ),

            'rear-wheel': parseNumber(
                values.reminderIntervals['rear-wheel'],
            ),

            motor: parseNumber(
                values.reminderIntervals.motor,
            ),
        },

        warningPercent: parseNumber(
            values.warningPercent,
        ),
    };
}

export function areMaintenanceSettingsEqual(
    first: MaintenanceSettings,
    second: MaintenanceSettings,
): boolean {
    return (
        MAINTENANCE_COMPONENT_FIELDS.every(
            ({ id }) =>
                first.reminderIntervals[id] ===
                second.reminderIntervals[id],
        ) &&

        first.warningPercent ===
        second.warningPercent
    );
}