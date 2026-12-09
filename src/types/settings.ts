import {
    maintenanceConfig,
    type MaintenanceComponentId,
} from '@/config/maintenance';

export type MaintenanceSettings = {
    reminderIntervals: Record<
        MaintenanceComponentId,
        number
    >;

    warningPercent: number;
};

export type AppSettings = {
    maintenance: MaintenanceSettings;
};

export function getDefaultMaintenanceSettings(): MaintenanceSettings {
    return {
        reminderIntervals: {
            ...maintenanceConfig.reminderIntervals,
        },

        warningPercent:
        maintenanceConfig.warningPercent,
    };
}

export function getDefaultSettings(): AppSettings {
    return {
        maintenance: getDefaultMaintenanceSettings(),
    };
}

export function isValidMaintenanceSettings(
    settings: MaintenanceSettings,
): boolean {
    const componentIds = Object.keys(
        maintenanceConfig.reminderIntervals,
    ) as MaintenanceComponentId[];

    return (
        componentIds.every((id) => {
            const interval =
                settings.reminderIntervals[id];

            return (
                Number.isFinite(interval) &&
                interval > 0
            );
        }) &&
        Number.isFinite(settings.warningPercent) &&
        settings.warningPercent > 0 &&
        settings.warningPercent < 100
    );
}