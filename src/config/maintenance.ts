import type { ComponentId } from '@/types/garage';

export type MaintenanceComponentId = Exclude<
    ComponentId,
    'battery'
>;

function parsePositiveNumber(
    value: string | undefined,
    fallback: number,
): number {
    const parsed = Number(value);

    return Number.isFinite(parsed) && parsed > 0
        ? parsed
        : fallback;
}

function parseWarningPercent(
    value: string | undefined,
): number {
    const parsed = Number(value);

    return Number.isFinite(parsed) &&
    parsed > 0 &&
    parsed < 100
        ? parsed
        : 80;
}

const reminderIntervals: Record<
    MaintenanceComponentId,
    number
> = {
    'front-brakes': parsePositiveNumber(
        process.env.EXPO_PUBLIC_FRONT_BRAKES_REMINDER_KM,
        1500,
    ),

    'rear-brakes': parsePositiveNumber(
        process.env.EXPO_PUBLIC_REAR_BRAKES_REMINDER_KM,
        2000,
    ),

    'front-wheel': parsePositiveNumber(
        process.env.EXPO_PUBLIC_FRONT_WHEEL_REMINDER_KM,
        4000,
    ),

    'rear-wheel': parsePositiveNumber(
        process.env.EXPO_PUBLIC_REAR_WHEEL_REMINDER_KM,
        2500,
    ),

    motor: parsePositiveNumber(
        process.env.EXPO_PUBLIC_MOTOR_REMINDER_KM,
        10000,
    ),
};

export const maintenanceConfig = {
    reminderIntervals,

    warningPercent: parseWarningPercent(
        process.env.EXPO_PUBLIC_MAINTENANCE_WARNING_PERCENT,
    ),
} as const;