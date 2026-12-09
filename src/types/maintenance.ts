import type {
    MaintenanceComponentId,
} from '@/config/maintenance';

import type {
    MaintenanceSettings,
} from './settings';

import {
    getComponentKm,
    type BikeComponent,
    type GarageData,
} from './garage';

export type MaintenanceReminderStatus =
    | 'normal'
    | 'due-soon'
    | 'due'
    | 'unknown';

export type MaintenanceReminder = {
    componentId: MaintenanceComponentId;
    name: string;

    installedAt: string | null;
    installedAtKm: number | null;

    currentMileageKm: number;
    distanceInServiceKm: number | null;

    intervalKm: number;
    dueAtKm: number | null;

    remainingKm: number | null;
    overdueKm: number | null;

    progress: number | null;
    status: MaintenanceReminderStatus;
};

export function getMaintenanceStatus(
    progress: number | null,
    warningPercent: number,
): MaintenanceReminderStatus {
    if (progress === null) {
        return 'unknown';
    }

    if (progress >= 100) {
        return 'due';
    }

    if (progress >= warningPercent) {
        return 'due-soon';
    }

    return 'normal';
}

export function getMaintenanceReminder(
    component: BikeComponent,
    totalMileageKm: number,
    settings: MaintenanceSettings,
): MaintenanceReminder | null {
    if (component.id === 'battery') {
        return null;
    }

    const intervalKm =
        settings.reminderIntervals[component.id];

    const componentKm = getComponentKm(
        component,
        totalMileageKm,
    );

    const distanceInServiceKm =
        componentKm !== null &&
        Number.isFinite(componentKm) &&
        componentKm >= 0 &&
        component.installedAtKm !== null &&
        component.installedAtKm >= 0
            ? componentKm
            : null;

    const progress =
        distanceInServiceKm === null
            ? null
            : (distanceInServiceKm / intervalKm) * 100;

    return {
        componentId: component.id,
        name: component.name,

        installedAt: component.installedAt,
        installedAtKm: component.installedAtKm,

        currentMileageKm: totalMileageKm,
        distanceInServiceKm,

        intervalKm,

        dueAtKm:
            distanceInServiceKm === null ||
            component.installedAtKm === null
                ? null
                : component.installedAtKm + intervalKm,

        remainingKm:
            distanceInServiceKm === null
                ? null
                : Math.max(
                    0,
                    intervalKm - distanceInServiceKm,
                ),

        overdueKm:
            distanceInServiceKm === null
                ? null
                : Math.max(
                    0,
                    distanceInServiceKm - intervalKm,
                ),

        progress,
        status: getMaintenanceStatus(
            progress,
            settings.warningPercent,
        ),
    };
}

export function getMaintenanceReminders(
    garage: GarageData,
    settings: MaintenanceSettings,
): MaintenanceReminder[] {
    return garage.components
        .map((component) =>
            getMaintenanceReminder(
                component,
                garage.bicycle.totalMileageKm,
                settings,
            ),
        )
        .filter(
            (reminder): reminder is MaintenanceReminder =>
                reminder !== null,
        );
}