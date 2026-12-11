import {
    Disc3,
    CircleDot,
    Cog,
} from 'lucide-react-native';

import type {
    MaintenanceComponentId,
} from '@/config/maintenance';

import type {
    MaintenanceReminderStatus,
    MaintenanceReminder,
} from '@/types/maintenance';

import { formatKm } from '@/types/garage';
import { colors } from '@/theme';

import type {
    IconName,
} from '@/components/ui/iconRegistry';

import type {
    MaintenanceTone,
} from '@/theme';

export const maintenanceIconNames: Record<
    MaintenanceComponentId,
    IconName
> = {
    'front-brakes': 'brake',
    'rear-brakes': 'brake',
    'front-wheel': 'wheel',
    'rear-wheel': 'wheel',
    motor: 'motor',
};

export const maintenanceStatusTones: Record<
    MaintenanceReminderStatus,
    MaintenanceTone | null
> = {
    normal: 'normal',
    'due-soon': 'warning',
    due: 'overdue',
    unknown: null,
};

export const maintenanceIcons = {
    'front-brakes': Disc3,
    'rear-brakes': Disc3,
    'front-wheel': CircleDot,
    'rear-wheel': CircleDot,
    motor: Cog,
} satisfies Record<
    MaintenanceComponentId,
    typeof Disc3
>;

export const maintenanceStatusColors: Record<
    MaintenanceReminderStatus,
    string
> = {
    normal: colors.primary,
    'due-soon': colors.warning,
    due: colors.danger,
    unknown: colors.textSecondary,
};

export const maintenanceStatusLabels: Record<
    MaintenanceReminderStatus,
    string
> = {
    normal: 'Below threshold',
    'due-soon': 'Due soon',
    due: 'Inspection recommended',
    unknown: 'Unknown',
};

export function getMaintenanceDescription(
    reminder: MaintenanceReminder,
): string {
    if (
        reminder.remainingKm === null ||
        reminder.overdueKm === null
    ) {
        return 'Installation mileage unknown';
    }

    if (reminder.overdueKm > 0) {
        return `${formatKm(reminder.overdueKm)} overdue`;
    }

    if (reminder.status === 'due') {
        return 'Inspection recommended';
    }

    return `${formatKm(reminder.remainingKm)} remaining`;
}