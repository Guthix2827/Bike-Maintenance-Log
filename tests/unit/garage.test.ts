import { describe, expect, it } from 'vitest';
import {
    getComponentKm,
    isComponentConfigured,
    getBatteryEnergyWh,
    isValidDate,
    isValidService,
    getServiceHistory,
    type BikeComponent,
    type GarageData,
    type ServiceInput,
} from '@/types/garage';

const component: BikeComponent = { id: 'front-brakes', name: 'Front brakes', installedAt: null, installedAtKm: null };

describe('getComponentKm', () => {
    it('returns null when installation mileage is unknown', () => {
        expect(getComponentKm(component, 1000)).toBeNull();
    });

    it('calculates distance since installation', () => {
        expect(getComponentKm({ ...component, installedAtKm: 250 }, 1000)).toBe(750);
    });

    it('supports installation at zero mileage', () => {
        expect(getComponentKm({ ...component, installedAtKm: 0 }, 1000)).toBe(1000);
    });

    it('returns zero for a newly installed component', () => {
        expect(getComponentKm({ ...component, installedAtKm: 1000 }, 1000)).toBe(0);
    });

    it('rejects installation mileage exceeding bicycle mileage', () => {
        expect(getComponentKm({ ...component, installedAtKm: 1500 }, 1000)).toBeNull();
    });
});

describe('isComponentConfigured', () => {
    it('recognizes an unconfigured component', () => {
        expect(isComponentConfigured(component)).toBe(false);
    });

    it('recognizes zero installation mileage as configured', () => {
        expect(isComponentConfigured({ ...component, installedAtKm: 0 })).toBe(true);
    });

    it('recognizes a configured installation date', () => {
        expect(isComponentConfigured({ ...component, installedAt: '2026-12-01' })).toBe(true);
    });

    it('recognizes a configured brand', () => {
        expect(isComponentConfigured({ ...component, brand: 'Shimano' })).toBe(true);
    });

    it('ignores whitespace-only metadata', () => {
        expect(isComponentConfigured({ ...component, brand: ' ', model: ' ', notes: ' ' })).toBe(false);
    });
});

describe('getBatteryEnergyWh', () => {
    const battery: BikeComponent = {
        id: 'battery',
        name: 'Battery',
        installedAt: null,
        installedAtKm: null,
        voltage: 48,
        capacityAh: 20,
    };

    it('calculates battery energy in watt-hours', () => {
        expect(getBatteryEnergyWh(battery)).toBe(960);
    });

    it('supports fractional capacity', () => {
        expect(getBatteryEnergyWh({ ...battery, capacityAh: 17.5 })).toBe(840);
    });

    it('returns null for non-battery components', () => {
        expect(getBatteryEnergyWh(component)).toBeNull();
    });

    it.each([undefined, 0, -48, NaN, Infinity])('rejects invalid voltage: %s', voltage => {
        expect(getBatteryEnergyWh({ ...battery, voltage })).toBeNull();
    });

    it.each([undefined, 0, -20, NaN, Infinity])('rejects invalid capacity: %s', capacityAh => {
        expect(getBatteryEnergyWh({ ...battery, capacityAh })).toBeNull();
    });

    it('rejects energy exceeding the finite number range', () => {
        expect(getBatteryEnergyWh({ ...battery, voltage: Number.MAX_VALUE })).toBeNull();
    });
});

describe('isValidDate', () => {
    it.each(['2026-01-01', '2026-12-31', '2028-02-29'])('accepts valid date: %s', date => {
        expect(isValidDate(date)).toBe(true);
    });

    it.each([
        '',
        'invalid',
        '2026-02-29',
        '2026-02-30',
        '2026-04-31',
        '2026-13-01',
        '2026-00-01',
        '2026-01-00',
        '2026-1-1',
        '01/12/2026',
        '2026-12-01T00:00:00Z',
    ])('rejects invalid date: %s', date => {
        expect(isValidDate(date)).toBe(false);
    });
});

const garage: GarageData = {
    bicycle: { id: 'bike-1', name: 'Test bicycle', totalMileageKm: 1000 },
    components: [component],
    replacementHistory: [],
    serviceHistory: [],
};

const service: ServiceInput = {
    type: 'maintenance',
    componentId: 'front-brakes',
    description: 'Brake adjustment',
    servicedAt: '2026-01-01',
    servicedAtKm: 750,
    method: 'self',
};

describe('isValidService', () => {
    it('accepts a valid maintenance record', () => {
        expect(isValidService(service, garage)).toBe(true);
    });

    it('accepts a repair record', () => {
        expect(isValidService({ ...service, type: 'repair' }, garage)).toBe(true);
    });

    it('accepts professional service', () => {
        expect(isValidService({ ...service, method: 'professional' }, garage)).toBe(true);
    });

    it.each(['general', 'other'] as const)('accepts service category: %s', componentId => {
        expect(isValidService({ ...service, componentId }, garage)).toBe(true);
    });

    it('rejects a component not present in the garage', () => {
        expect(isValidService({ ...service, componentId: 'motor' }, garage)).toBe(false);
    });

    it.each(['', '   '])('rejects an empty description', description => {
        expect(isValidService({ ...service, description }, garage)).toBe(false);
    });

    it('rejects an invalid service date', () => {
        expect(isValidService({ ...service, servicedAt: '2026-02-30' }, garage)).toBe(false);
    });

    it('rejects a future service date', () => {
        expect(isValidService({ ...service, servicedAt: '9999-12-31' }, garage)).toBe(false);
    });

    it.each([0, 500, 1000])('accepts valid service mileage: %s', servicedAtKm => {
        expect(isValidService({ ...service, servicedAtKm }, garage)).toBe(true);
    });

    it.each([-1, 1001, NaN, Infinity])('rejects invalid service mileage: %s', servicedAtKm => {
        expect(isValidService({ ...service, servicedAtKm }, garage)).toBe(false);
    });
});

describe('getServiceHistory', () => {
    it('returns an empty history when no records exist', () => {
        expect(getServiceHistory(garage)).toEqual([]);
    });

    it('converts service records into history entries', () => {
        const history = getServiceHistory({ ...garage, serviceHistory: [{ ...service, id: 'service-1' }] });

        expect(history).toEqual([
            {
                id: 'service-1',
                type: 'maintenance',
                componentId: 'front-brakes',
                description: 'Brake adjustment',
                date: '2026-01-01',
                km: 750,
                method: 'self',
                notes: undefined,
            },
        ]);
    });

    it('combines replacements and service records', () => {
        const history = getServiceHistory({
            ...garage,
            serviceHistory: [{ ...service, id: 'service-1' }],
            replacementHistory: [
                {
                    id: 'replacement-1',
                    componentId: component.id,
                    previousComponent: component,
                    newComponent: { ...component, installedAt: '2026-02-01', installedAtKm: 1000 },
                    replacedAt: '2026-02-01',
                    replacedAtKm: 1000,
                    method: 'professional',
                },
            ],
        });

        expect(history.map(record => record.id)).toEqual(['replacement-1', 'service-1']);
        expect(history.map(record => record.type)).toEqual(['replacement', 'maintenance']);
    });

    it('sorts records by date in descending order', () => {
        const history = getServiceHistory({
            ...garage,
            serviceHistory: [
                { ...service, id: 'older', servicedAt: '2026-01-01' },
                { ...service, id: 'newer', servicedAt: '2026-02-01' },
            ],
        });

        expect(history.map(record => record.id)).toEqual(['newer', 'older']);
    });

    it('sorts records on the same date by descending mileage', () => {
        const history = getServiceHistory({
            ...garage,
            serviceHistory: [
                { ...service, id: 'lower', servicedAtKm: 500 },
                { ...service, id: 'higher', servicedAtKm: 900 },
            ],
        });

        expect(history.map(record => record.id)).toEqual(['higher', 'lower']);
    });
});
