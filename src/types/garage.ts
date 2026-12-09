import type { Bicycle } from './bicycle';

export type ComponentId =
    | 'front-brakes'
    | 'rear-brakes'
    | 'front-wheel'
    | 'rear-wheel'
    | 'motor'
    | 'battery';

export type BikeComponent = {
    id: ComponentId;
    name: string;

    installedAt: string | null;
    installedAtKm: number | null;

    brand?: string;
    model?: string;
    notes?: string;

    voltage?: number;
    capacityAh?: number;
};

export type InstallationMethod =
    | 'self'
    | 'professional';

export type ReplacementRecord = {
    id: string;
    componentId: ComponentId;

    previousComponent: BikeComponent;
    newComponent: BikeComponent;

    replacedAt: string;
    replacedAtKm: number;

    method: InstallationMethod;
    notes?: string;
};

export type ReplacementInput = {
    component: BikeComponent;
    replacedAt: string;
    replacedAtKm: number;
    method: InstallationMethod;
    notes?: string;
};

export type GarageData = {
    bicycle: Bicycle;
    components: BikeComponent[];
    replacementHistory: ReplacementRecord[];
    serviceHistory: ServiceRecord[];
};

export type ServiceType =
    | 'repair'
    | 'maintenance';

export type ServiceComponentId =
    | ComponentId
    | 'general'
    | 'other';

export type ServiceInput = {
    type: ServiceType;
    componentId: ServiceComponentId;

    description: string;

    servicedAt: string;
    servicedAtKm: number;

    method: InstallationMethod;

    notes?: string;
};

export type ServiceRecord = ServiceInput & {
    id: string;
};

export type ServiceHistoryEntry = {
    id: string;

    type: ServiceType | 'replacement';
    componentId: ServiceComponentId;

    description: string;

    date: string;
    km: number;

    method: InstallationMethod;

    notes?: string;
};

export function getComponentKm(
    component: BikeComponent,
    totalKm: number,
): number | null {
    if (
        component.installedAtKm === null ||
        component.installedAtKm > totalKm
    ) {
        return null;
    }

    return totalKm - component.installedAtKm;
}

export function formatKm(km: number | null): string {
    if (km === null) {
        return 'Unknown';
    }

    return `${km.toLocaleString('en-US', {
        maximumFractionDigits: 2,
    })} km`;
}

export function formatDate(date: string | null): string {
    if (!date) {
        return 'Unknown';
    }

    return new Date(
        `${date}T00:00:00`,
    ).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

export function getTodayDate(): string {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

export function isValidDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const date = new Date(`${value}T00:00:00Z`);

    return (
        Number.isFinite(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
    );
}

export function getServiceComponentName(
    garage: GarageData,
    componentId: ServiceComponentId,
): string {
    if (componentId === 'general') {
        return 'General / Entire bicycle';
    }

    if (componentId === 'other') {
        return 'Other';
    }

    return garage.components.find(
        (component) => component.id === componentId,
    )?.name ?? 'Unknown component';
}

export function getServiceHistory(
    garage: GarageData,
): ServiceHistoryEntry[] {
    const replacements: ServiceHistoryEntry[] =
        garage.replacementHistory.map((record) => ({
            id: record.id,
            type: 'replacement',
            componentId: record.componentId,
            description: `${record.newComponent.name} replaced`,
            date: record.replacedAt,
            km: record.replacedAtKm,
            method: record.method,
            notes: record.notes,
        }));

    const services: ServiceHistoryEntry[] =
        garage.serviceHistory.map((record) => ({
            id: record.id,
            type: record.type,
            componentId: record.componentId,
            description: record.description,
            date: record.servicedAt,
            km: record.servicedAtKm,
            method: record.method,
            notes: record.notes,
        }));

    return [...replacements, ...services].sort(
        (a, b) =>
            b.date.localeCompare(a.date) ||
            b.km - a.km,
    );
}

export function isValidService(
    input: ServiceInput,
    garage: GarageData,
): boolean {
    const validComponent =
        input.componentId === 'general' ||
        input.componentId === 'other' ||
        garage.components.some(
            (component) =>
                component.id === input.componentId,
        );

    return (
        validComponent &&
        (
            input.type === 'repair' ||
            input.type === 'maintenance'
        ) &&
        (
            input.method === 'self' ||
            input.method === 'professional'
        ) &&
        input.description.trim().length > 0 &&
        isValidDate(input.servicedAt) &&
        input.servicedAt <= getTodayDate() &&
        Number.isFinite(input.servicedAtKm) &&
        input.servicedAtKm >= 0 &&
        input.servicedAtKm <= garage.bicycle.totalMileageKm
    );
}

export function getBatteryEnergyWh(
    component: BikeComponent,
): number | null {
    const { voltage, capacityAh } = component;

    if (
        component.id !== 'battery' ||
        voltage === undefined ||
        capacityAh === undefined ||
        !Number.isFinite(voltage) ||
        !Number.isFinite(capacityAh) ||
        voltage <= 0 ||
        capacityAh <= 0
    ) {
        return null;
    }

    const energy = voltage * capacityAh;

    return Number.isFinite(energy)
        ? energy
        : null;
}