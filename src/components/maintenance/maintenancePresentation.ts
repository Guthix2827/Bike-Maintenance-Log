import type { TranslateFunction } from '@/localization/types';
import type { MaintenanceComponentId } from '@/config/maintenance';
import type { MaintenanceReminderStatus, MaintenanceReminder } from '@/types/maintenance';
import { formatKm } from '@/types/garage';
import { colors } from '@/theme';
import type { IconName } from '@/components/ui/iconRegistry';
import type { MaintenanceTone } from '@/theme';
import { AppLocale } from '@/localization';

export const maintenanceIconNames: Record<MaintenanceComponentId, IconName> = {
    'front-brakes': 'brake',
    'rear-brakes': 'brake',
    'front-wheel': 'wheel',
    'rear-wheel': 'wheel',
    motor: 'motor',
};

export const maintenanceStatusTones: Record<MaintenanceReminderStatus, MaintenanceTone | null> = {
    normal: 'normal',
    'due-soon': 'warning',
    due: 'overdue',
    unknown: null,
};

export const maintenanceStatusColors: Record<MaintenanceReminderStatus, string> = {
    normal: colors.primary,
    'due-soon': colors.warning,
    due: colors.danger,
    unknown: colors.textSecondary,
};

export const maintenanceStatusLabels: Record<MaintenanceReminderStatus, string> = {
    normal: 'Below threshold',
    'due-soon': 'Due soon',
    due: 'Inspection recommended',
    unknown: 'Unknown',
};

export function getMaintenanceDescription(
    reminder: MaintenanceReminder,
    t: TranslateFunction,
    locale: AppLocale = 'en',
): string {
    if (reminder.remainingKm === null || reminder.overdueKm === null) {
        return t('dynamic.unknownMileage');
    }

    if (reminder.overdueKm > 0) {
        return t('dynamic.overdue', { distance: formatKm(reminder.overdueKm, t, locale) });
    }

    if (reminder.status === 'due') {
        return t('maintenanceStatus.due');
    }

    return t('dynamic.remaining', { distance: formatKm(reminder.remainingKm, t, locale) });
}
