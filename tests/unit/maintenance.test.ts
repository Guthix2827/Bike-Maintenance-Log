import { describe, expect, it } from 'vitest';
import { getMaintenanceStatus, getMaintenanceReminder, getMaintenanceReminders } from '@/types/maintenance';
import type { BikeComponent, GarageData } from '@/types/garage';
import type { MaintenanceSettings } from '@/types/settings';

const settings: MaintenanceSettings = {
    reminderIntervals: {
        'front-brakes': 1500,
        'rear-brakes': 2000,
        'front-wheel': 4000,
        'rear-wheel': 2500,
        motor: 10000,
    },
    warningPercent: 80,
};

const component: BikeComponent = {
    id: 'front-brakes',
    name: 'Front brakes',
    installedAt: '2026-01-01',
    installedAtKm: 500,
};

describe('getMaintenanceStatus', () => {
    it('returns unknown when progress is unavailable', () => {
        expect(getMaintenanceStatus(null, 80)).toBe('unknown');
    });

    it.each([0, 25, 50, 79.99])('returns normal at %s percent', progress => {
        expect(getMaintenanceStatus(progress, 80)).toBe('normal');
    });

    it.each([80, 90, 99.99])('returns due-soon at %s percent', progress => {
        expect(getMaintenanceStatus(progress, 80)).toBe('due-soon');
    });

    it.each([100, 120, 200])('returns due at %s percent', progress => {
        expect(getMaintenanceStatus(progress, 80)).toBe('due');
    });

    it('respects a custom warning threshold', () => {
        expect(getMaintenanceStatus(59, 60)).toBe('normal');
        expect(getMaintenanceStatus(60, 60)).toBe('due-soon');
    });
});

describe('getMaintenanceReminder', () => {
    it('calculates maintenance reminder values', () => {
        const reminder = getMaintenanceReminder(component, 1000, settings);

        expect(reminder).toMatchObject({
            componentId: 'front-brakes',
            installedAtKm: 500,
            currentMileageKm: 1000,
            distanceInServiceKm: 500,
            intervalKm: 1500,
            dueAtKm: 2000,
            remainingKm: 1000,
            overdueKm: 0,
            status: 'normal',
        });
        expect(reminder?.progress).toBeCloseTo(100 / 3);
    });

    it('returns zero progress for a newly installed component', () => {
        expect(getMaintenanceReminder(component, 500, settings)).toMatchObject({
            distanceInServiceKm: 0,
            remainingKm: 1500,
            overdueKm: 0,
            progress: 0,
            status: 'normal',
        });
    });

    it('returns due-soon at the exact warning threshold', () => {
        expect(getMaintenanceReminder(component, 1700, settings)).toMatchObject({
            distanceInServiceKm: 1200,
            remainingKm: 300,
            overdueKm: 0,
            progress: 80,
            status: 'due-soon',
        });
    });

    it('returns due at the exact maintenance interval', () => {
        expect(getMaintenanceReminder(component, 2000, settings)).toMatchObject({
            distanceInServiceKm: 1500,
            remainingKm: 0,
            overdueKm: 0,
            progress: 100,
            status: 'due',
        });
    });

    it('calculates overdue distance without negative remaining distance', () => {
        expect(getMaintenanceReminder(component, 2300, settings)).toMatchObject({
            distanceInServiceKm: 1800,
            remainingKm: 0,
            overdueKm: 300,
            progress: 120,
            status: 'due',
        });
    });

    it('supports installation at zero mileage', () => {
        expect(getMaintenanceReminder({ ...component, installedAtKm: 0 }, 1500, settings)).toMatchObject({
            distanceInServiceKm: 1500,
            dueAtKm: 1500,
            progress: 100,
            status: 'due',
        });
    });

    it.each([null, -1, 1001, NaN, Infinity])('handles invalid installation mileage: %s', installedAtKm => {
        expect(getMaintenanceReminder({ ...component, installedAtKm }, 1000, settings)).toMatchObject({
            distanceInServiceKm: null,
            dueAtKm: null,
            remainingKm: null,
            overdueKm: null,
            progress: null,
            status: 'unknown',
        });
    });

    it.each([-1, NaN, Infinity])('handles invalid bicycle mileage: %s', totalMileageKm => {
        expect(getMaintenanceReminder(component, totalMileageKm, settings)).toMatchObject({
            distanceInServiceKm: null,
            progress: null,
            status: 'unknown',
        });
    });

    it('uses the configured interval for each component', () => {
        expect(getMaintenanceReminder({ ...component, id: 'motor' }, 1000, settings)).toMatchObject({
            intervalKm: 10000,
            dueAtKm: 10500,
            remainingKm: 9500,
            progress: 5,
            status: 'normal',
        });
    });

    it('respects custom maintenance settings', () => {
        const customSettings: MaintenanceSettings = {
            reminderIntervals: { ...settings.reminderIntervals, 'front-brakes': 1000 },
            warningPercent: 60,
        };

        expect(getMaintenanceReminder(component, 1100, customSettings)).toMatchObject({
            intervalKm: 1000,
            dueAtKm: 1500,
            remainingKm: 400,
            progress: 60,
            status: 'due-soon',
        });
    });

    it('resets progress following component replacement', () => {
        const replacedComponent: BikeComponent = { ...component, installedAtKm: 2300 };

        expect(getMaintenanceReminder(replacedComponent, 2300, settings)).toMatchObject({
            distanceInServiceKm: 0,
            dueAtKm: 3800,
            remainingKm: 1500,
            overdueKm: 0,
            progress: 0,
            status: 'normal',
        });
    });

    it('does not generate battery maintenance reminders', () => {
        expect(getMaintenanceReminder({ ...component, id: 'battery' }, 1000, settings)).toBeNull();
    });
});

describe('getMaintenanceReminders', () => {
    const garage: GarageData = {
        bicycle: { id: 'bike-1', name: 'Test bicycle', totalMileageKm: 2000 },
        components: [
            component,
            { ...component, id: 'rear-brakes' },
            { ...component, id: 'front-wheel' },
            { ...component, id: 'rear-wheel' },
            { ...component, id: 'motor' },
            { ...component, id: 'battery' },
        ],
        replacementHistory: [],
        serviceHistory: [],
    };

    it('generates reminders for all five supported components', () => {
        const reminders = getMaintenanceReminders(garage, settings);

        expect(reminders.map(reminder => reminder.componentId)).toEqual([
            'front-brakes',
            'rear-brakes',
            'front-wheel',
            'rear-wheel',
            'motor',
        ]);
    });

    it('uses the current bicycle mileage for every reminder', () => {
        const reminders = getMaintenanceReminders(garage, settings);

        expect(reminders.every(reminder => reminder.currentMileageKm === 2000)).toBe(true);
    });

    it('retains reminders for unconfigured components', () => {
        const reminders = getMaintenanceReminders(
            { ...garage, components: [{ ...component, installedAtKm: null }] },
            settings,
        );

        expect(reminders).toHaveLength(1);
        expect(reminders[0].status).toBe('unknown');
    });

    it('returns an empty array when no components exist', () => {
        expect(getMaintenanceReminders({ ...garage, components: [] }, settings)).toEqual([]);
    });

    it('returns an empty array when only a battery exists', () => {
        expect(getMaintenanceReminders({ ...garage, components: [{ ...component, id: 'battery' }] }, settings)).toEqual(
            [],
        );
    });
});
