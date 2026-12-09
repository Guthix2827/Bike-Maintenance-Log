import {
    and,
    desc,
    eq,
} from 'drizzle-orm';

import {
    getDatabase,
    type Database,
} from '@/database/client';

import {
    createDefaultGarage,
} from '@/constants/defaultGarage';

import {
    developmentConfig,
} from '@/config/development';

import {
    mockGarage,
} from '@/mocks/garage';

import {
    bicycles,
    components,
    replacementRecords,
    serviceRecords,
    type BicycleRow,
    type ComponentRow,
    type ReplacementRecordRow,
    type ComponentSnapshot,
    type ServiceRecordRow,
} from '@/database/schema';

import {
    kmToMeters,
    metersToKm,
    nullableKmToMeters,
    nullableMetersToKm,
    toNullableText,
    toOptionalText,
} from '@/database/conversions';

import {
    DEFAULT_COMPONENTS,
} from '@/constants/components';

import {
    generateId,
} from '@/utils/id';

import {
    getTodayDate,
    isValidDate,
    isValidService,
    type ComponentId,
    type BikeComponent,
    type ReplacementInput,
    type ReplacementRecord,
    type ServiceInput,
    type ServiceRecord,
    type GarageData,
} from '@/types/garage';

import type {
    Bicycle,
    BicycleUpdateInput,
    BicycleRegistrationInput,
} from '@/types/bicycle';

type GarageTransaction = Parameters<
    Parameters<Database['transaction']>[0]
>[0];

function mapBicycleRow(
    row: BicycleRow,
): Bicycle {
    return {
        id: row.id,

        name: row.name,

        brand:
            toOptionalText(row.brand),

        model:
            toOptionalText(row.model),

        totalMileageKm:
            metersToKm(row.totalMileageM),

        purchasedAt:
            toOptionalText(row.purchasedAt),

        notes:
            toOptionalText(row.notes),
    };
}

function mapBicycleInput(
    input: BicycleUpdateInput,
) {
    const name = input.name.trim();

    if (!name) {
        throw new RangeError(
            'Bicycle name is required.',
        );
    }

    const purchasedAt =
        toNullableText(input.purchasedAt);

    if (
        purchasedAt !== null &&
        (
            !isValidDate(purchasedAt) ||
            purchasedAt > getTodayDate()
        )
    ) {
        throw new RangeError(
            'Invalid bicycle purchase date.',
        );
    }

    return {
        name,

        brand:
            toNullableText(input.brand),

        model:
            toNullableText(input.model),

        purchasedAt,

        notes:
            toNullableText(input.notes),
    };
}

function readBicycle(
    tx: GarageTransaction,
): Bicycle | null {
    const rows = tx
        .select()
        .from(bicycles)
        .limit(2)
        .all();

    if (rows.length > 1) {
        throw new Error(
            'Multiple bicycles are not currently supported.',
        );
    }

    const row = rows[0];

    return row
        ? mapBicycleRow(row)
        : null;
}

export async function getBicycle(): Promise<Bicycle | null> {
    return getDatabase().transaction(
        (tx) => readBicycle(tx),
    );
}
function insertBicycle(
    tx: GarageTransaction,
    input: BicycleRegistrationInput,
): BicycleRow {
    const values =
        mapBicycleInput(input);

    const totalMileageM =
        kmToMeters(input.totalMileageKm);

    const bicycleId =
        generateId();

    const now = Date.now();

    const row = tx
        .insert(bicycles)
        .values({
            ...values,

            id: bicycleId,

            totalMileageM,

            createdAt: now,

            updatedAt: now,
        })
        .returning()
        .get();

    if (!row) {
        throw new Error(
            'Failed to create bicycle.',
        );
    }

    tx.insert(components)
        .values(
            DEFAULT_COMPONENTS.map(
                (component) => ({
                    id: generateId(),

                    bicycleId,

                    componentType:
                    component.id,

                    name: component.name,

                    installedAt: null,

                    installedAtM: null,

                    createdAt: now,

                    updatedAt: now,
                }),
            ),
        )
        .run();

    return row;
}

export async function registerBicycle(
    input: BicycleRegistrationInput,
): Promise<Bicycle> {
    return getDatabase().transaction((tx) => {
        const existing = tx
            .select({
                id: bicycles.id,
            })
            .from(bicycles)
            .limit(1)
            .get();

        if (existing) {
            throw new Error(
                'A bicycle is already registered.',
            );
        }

        return mapBicycleRow(
            insertBicycle(tx, input),
        );
    });
}

function ensureBicycle(
    tx: GarageTransaction,
): BicycleRow {
    const rows = tx
        .select()
        .from(bicycles)
        .limit(2)
        .all();

    if (rows.length > 1) {
        throw new Error(
            'Multiple bicycles are not currently supported.',
        );
    }

    if (rows[0]) {
        return rows[0];
    }

    const initialGarage =
        developmentConfig.useMockData
            ? mockGarage
            : createDefaultGarage();

    const bicycle = insertBicycle(
        tx,
        initialGarage.bicycle,
    );

    if (developmentConfig.useMockData) {
        for (const component of initialGarage.components) {
            const values = mapComponentInput(
                component,
                bicycle.totalMileageM,
            );

            tx.update(components)
                .set({
                    ...values,

                    updatedAt: Date.now(),
                })
                .where(
                    and(
                        eq(
                            components.bicycleId,
                            bicycle.id,
                        ),

                        eq(
                            components.componentType,
                            component.id,
                        ),
                    ),
                )
                .run();
        }
    }

    return bicycle;
}

export async function updateBicycle(
    input: BicycleUpdateInput,
): Promise<GarageData> {
    const values =
        mapBicycleInput(input);

    return getDatabase().transaction((tx) => {
        const bicycle =
            ensureBicycle(tx);

        const row = tx
            .update(bicycles)
            .set({
                ...values,

                updatedAt: Date.now(),
            })
            .where(
                eq(
                    bicycles.id,
                    bicycle.id,
                ),
            )
            .returning()
            .get();

        if (!row) {
            throw new Error(
                'Failed to update bicycle.',
            );
        }

        return requireGarage(tx);
    });
}

export async function addMileage(
    distanceKm: number,
): Promise<GarageData> {
    const distanceM =
        kmToMeters(distanceKm);

    if (distanceM <= 0) {
        throw new RangeError(
            'Distance must be at least one meter.',
        );
    }

    return getDatabase().transaction((tx) => {
        const bicycle =
            ensureBicycle(tx);

        const totalMileageM =
            bicycle.totalMileageM + distanceM;

        if (
            !Number.isSafeInteger(totalMileageM) ||
            totalMileageM < 0
        ) {
            throw new RangeError(
                'Total mileage exceeds the supported range.',
            );
        }

        const row = tx
            .update(bicycles)
            .set({
                totalMileageM,

                updatedAt: Date.now(),
            })
            .where(
                eq(
                    bicycles.id,
                    bicycle.id,
                ),
            )
            .returning()
            .get();

        if (!row) {
            throw new Error(
                'Failed to update bicycle mileage.',
            );
        }

        return requireGarage(tx);
    });
}

function mapComponentRow(
    row: ComponentRow,
): BikeComponent {
    return {
        id: row.componentType,

        name: row.name,

        installedAt:
        row.installedAt,

        installedAtKm:
            nullableMetersToKm(row.installedAtM),

        brand:
            toOptionalText(row.brand),

        model:
            toOptionalText(row.model),

        notes:
            toOptionalText(row.notes),

        voltage:
            row.voltage ?? undefined,

        capacityAh:
            row.capacityAh ?? undefined,
    };
}

function mapComponentInput(
    component: BikeComponent,
    totalMileageM: number,
) {
    if (
        !DEFAULT_COMPONENTS.some(
            (item) => item.id === component.id,
        )
    ) {
        throw new RangeError(
            'Invalid component type.',
        );
    }

    const name = component.name.trim();

    if (!name) {
        throw new RangeError(
            'Component name is required.',
        );
    }

    if (
        component.installedAt !== null &&
        (
            !isValidDate(component.installedAt) ||
            component.installedAt > getTodayDate()
        )
    ) {
        throw new RangeError(
            'Invalid component installation date.',
        );
    }

    const installedAtM =
        nullableKmToMeters(component.installedAtKm);

    if (
        installedAtM !== null &&
        installedAtM > totalMileageM
    ) {
        throw new RangeError(
            'Installation mileage exceeds bicycle mileage.',
        );
    }

    const voltage =
        component.voltage ?? null;

    const capacityAh =
        component.capacityAh ?? null;

    if (
        voltage !== null &&
        (
            !Number.isFinite(voltage) ||
            voltage <= 0
        )
    ) {
        throw new RangeError(
            'Invalid battery voltage.',
        );
    }

    if (
        capacityAh !== null &&
        (
            !Number.isFinite(capacityAh) ||
            capacityAh <= 0
        )
    ) {
        throw new RangeError(
            'Invalid battery capacity.',
        );
    }

    if (
        component.id !== 'battery' &&
        (
            voltage !== null ||
            capacityAh !== null
        )
    ) {
        throw new RangeError(
            'Battery specifications are only supported for batteries.',
        );
    }

    return {
        name,

        installedAt:
        component.installedAt,

        installedAtM,

        brand:
            toNullableText(component.brand),

        model:
            toNullableText(component.model),

        notes:
            toNullableText(component.notes),

        voltage,

        capacityAh,
    };
}

function readComponents(
    tx: GarageTransaction,
    bicycleId: string,
): BikeComponent[] {
    const rows = tx
        .select()
        .from(components)
        .where(
            eq(components.bicycleId, bicycleId),
        )
        .all();

    if (rows.length !== DEFAULT_COMPONENTS.length) {
        throw new Error(
            'Bicycle component slots are incomplete.',
        );
    }

    return DEFAULT_COMPONENTS.map((definition) => {
        const row = rows.find(
            (component) =>
                component.componentType === definition.id,
        );

        if (!row) {
            throw new Error(
                `Missing component: ${definition.id}`,
            );
        }

        return mapComponentRow(row);
    });
}

export async function getComponents(
    bicycleId: string,
): Promise<BikeComponent[]> {
    return getDatabase().transaction(
        (tx) => readComponents(tx, bicycleId),
    );
}

export async function updateComponent(
    component: BikeComponent,
): Promise<GarageData> {
    return getDatabase().transaction((tx) => {
        const bicycle =
            ensureBicycle(tx);

        const values =
            mapComponentInput(
                component,
                bicycle.totalMileageM,
            );

        const row = tx
            .update(components)
            .set({
                ...values,

                updatedAt: Date.now(),
            })
            .where(
                and(
                    eq(
                        components.bicycleId,
                        bicycle.id,
                    ),

                    eq(
                        components.componentType,
                        component.id,
                    ),
                ),
            )
            .returning()
            .get();

        if (!row) {
            throw new Error(
                'Component not found.',
            );
        }

        return requireGarage(tx);
    });
}

function createComponentSnapshot(
    component: BikeComponent,
): ComponentSnapshot {
    return {
        version: 1,

        component: {
            ...component,
        },
    };
}

function readComponentSnapshot(
    snapshot: ComponentSnapshot,
    componentId: ComponentId,
): BikeComponent {
    if (
        !snapshot ||
        snapshot.version !== 1 ||
        !snapshot.component ||
        typeof snapshot.component !== 'object'
    ) {
        throw new Error(
            'Invalid or unsupported component snapshot.',
        );
    }

    const component = snapshot.component;

    if (
        component.id !== componentId ||
        typeof component.name !== 'string'
    ) {
        throw new Error(
            'Invalid component snapshot identity.',
        );
    }

    const optionalTextFields = [
        component.brand,
        component.model,
        component.notes,
    ];

    if (
        optionalTextFields.some(
            (value) =>
                value !== undefined &&
                typeof value !== 'string',
        )
    ) {
        throw new Error(
            'Invalid component snapshot text fields.',
        );
    }

    if (
        component.installedAt !== null &&
        typeof component.installedAt !== 'string'
    ) {
        throw new Error(
            'Invalid snapshot installation date.',
        );
    }

    if (
        component.installedAtKm !== null &&
        typeof component.installedAtKm !== 'number'
    ) {
        throw new Error(
            'Invalid snapshot installation mileage.',
        );
    }

    mapComponentInput(
        component,
        Number.MAX_SAFE_INTEGER,
    );

    return {
        ...component,
    };
}

function mapReplacementRow(
    row: ReplacementRecordRow,
    componentId: ComponentId,
): ReplacementRecord {
    const previousComponent =
        readComponentSnapshot(
            row.previousComponent,
            componentId,
        );

    const newComponent =
        readComponentSnapshot(
            row.newComponent,
            componentId,
        );

    if (
        !isValidDate(row.replacedAt) ||
        (
            row.method !== 'self' &&
            row.method !== 'professional'
        ) ||
        newComponent.installedAt !== row.replacedAt ||
        newComponent.installedAtKm === null ||
        kmToMeters(newComponent.installedAtKm) !==
        row.replacedAtM
    ) {
        throw new Error(
            'Invalid replacement history record.',
        );
    }

    return {
        id: row.id,

        componentId,

        previousComponent,

        newComponent,

        replacedAt:
        row.replacedAt,

        replacedAtKm:
            metersToKm(row.replacedAtM),

        method:
        row.method,

        notes:
            toOptionalText(row.notes),
    };
}

export async function replaceComponent(
    input: ReplacementInput,
): Promise<GarageData> {
    if (
        input.method !== 'self' &&
        input.method !== 'professional'
    ) {
        throw new RangeError(
            'Invalid installation method.',
        );
    }

    return getDatabase().transaction((tx) => {
        const bicycle = ensureBicycle(tx);
        const bicycleId = bicycle.id;

        if (!bicycle) {
            throw new Error(
                'Bicycle not found.',
            );
        }

        const current = tx
            .select()
            .from(components)
            .where(
                and(
                    eq(
                        components.bicycleId,
                        bicycleId,
                    ),

                    eq(
                        components.componentType,
                        input.component.id,
                    ),
                ),
            )
            .get();

        if (!current) {
            throw new Error(
                'Component not found.',
            );
        }

        const replacedAtM =
            kmToMeters(input.replacedAtKm);

        if (
            !isValidDate(input.replacedAt) ||
            input.replacedAt > getTodayDate()
        ) {
            throw new RangeError(
                'Invalid replacement date.',
            );
        }

        if (
            replacedAtM > bicycle.totalMileageM
        ) {
            throw new RangeError(
                'Replacement mileage exceeds bicycle mileage.',
            );
        }

        if (
            current.installedAt !== null &&
            input.replacedAt < current.installedAt
        ) {
            throw new RangeError(
                'Replacement date precedes the current installation.',
            );
        }

        if (
            current.installedAtM !== null &&
            replacedAtM < current.installedAtM
        ) {
            throw new RangeError(
                'Replacement mileage precedes the current installation.',
            );
        }

        const previousComponent =
            mapComponentRow(current);

        const values = mapComponentInput(
            {
                ...input.component,

                installedAt:
                input.replacedAt,

                installedAtKm:
                input.replacedAtKm,
            },
            bicycle.totalMileageM,
        );

        const now = Date.now();

        const updated = tx
            .update(components)
            .set({
                ...values,

                updatedAt: now,
            })
            .where(
                eq(components.id, current.id),
            )
            .returning()
            .get();

        if (!updated) {
            throw new Error(
                'Failed to replace component.',
            );
        }

        const newComponent =
            mapComponentRow(updated);

        const record = tx
            .insert(replacementRecords)
            .values({
                id: generateId(),

                componentId:
                current.id,

                previousComponent:
                    createComponentSnapshot(
                        previousComponent,
                    ),

                newComponent:
                    createComponentSnapshot(
                        newComponent,
                    ),

                replacedAt:
                input.replacedAt,

                replacedAtM,

                method:
                input.method,

                notes:
                    toNullableText(input.notes),

                createdAt: now,
            })
            .returning()
            .get();

        if (!record) {
            throw new Error(
                'Failed to create replacement history.',
            );
        }

        return requireGarage(tx);
    });
}

function readReplacementHistory(
    tx: GarageTransaction,
    bicycleId: string,
): ReplacementRecord[] {
    const rows = tx
        .select({
            record: replacementRecords,

            componentType:
            components.componentType,
        })
        .from(replacementRecords)
        .innerJoin(
            components,

            eq(
                replacementRecords.componentId,
                components.id,
            ),
        )
        .where(
            eq(
                components.bicycleId,
                bicycleId,
            ),
        )
        .orderBy(
            desc(replacementRecords.replacedAt),

            desc(replacementRecords.replacedAtM),

            desc(replacementRecords.createdAt),

            desc(replacementRecords.id),
        )
        .all();

    return rows.map(
        ({ record, componentType }) =>
            mapReplacementRow(
                record,
                componentType,
            ),
    );
}

export async function getReplacementHistory(
    bicycleId: string,
): Promise<ReplacementRecord[]> {
    return getDatabase().transaction(
        (tx) => readReplacementHistory(tx, bicycleId),
    );
}

function mapServiceRow(
    row: ServiceRecordRow,
): ServiceRecord {
    return {
        id: row.id,

        type: row.type,

        componentId:
        row.componentType,

        description:
        row.description,

        servicedAt:
        row.servicedAt,

        servicedAtKm:
            metersToKm(row.servicedAtM),

        method:
        row.method,

        notes:
            toOptionalText(row.notes),
    };
}

export async function addService(input: ServiceInput): Promise<GarageData> {
    return getDatabase().transaction((tx) => {
        const bicycle = ensureBicycle(tx);
        const bicycleId = bicycle.id;

        const componentRows = tx
            .select()
            .from(components)
            .where(
                eq(
                    components.bicycleId,
                    bicycleId,
                ),
            )
            .all();

        const garage: GarageData = {
            bicycle:
                mapBicycleRow(bicycle),

            components:
                componentRows.map(mapComponentRow),

            replacementHistory: [],

            serviceHistory: [],
        };

        if (!isValidService(input, garage)) {
            throw new RangeError(
                'Invalid service record.',
            );
        }

        const servicedAtM =
            kmToMeters(input.servicedAtKm);

        const now = Date.now();

        const row = tx
            .insert(serviceRecords)
            .values({
                id: generateId(),

                bicycleId,

                componentType:
                input.componentId,

                type:
                input.type,

                description:
                    input.description.trim(),

                servicedAt:
                input.servicedAt,

                servicedAtM,

                method:
                input.method,

                notes:
                    toNullableText(input.notes),

                createdAt: now,

                updatedAt: now,
            })
            .returning()
            .get();

        if (!row) {
            throw new Error(
                'Failed to create service record.',
            );
        }

        return requireGarage(tx);
    });
}

function readServiceRecords(
    tx: GarageTransaction,
    bicycleId: string,
): ServiceRecord[] {
    const rows = tx
        .select()
        .from(serviceRecords)
        .where(
            eq(
                serviceRecords.bicycleId,
                bicycleId,
            ),
        )
        .orderBy(
            desc(serviceRecords.servicedAt),

            desc(serviceRecords.servicedAtM),

            desc(serviceRecords.createdAt),

            desc(serviceRecords.id),
        )
        .all();

    return rows.map(mapServiceRow);
}

export async function getServiceRecords(
    bicycleId: string,
): Promise<ServiceRecord[]> {
    return getDatabase().transaction(
        (tx) => readServiceRecords(tx, bicycleId),
    );
}

function readGarage(
    tx: GarageTransaction,
): GarageData | null {
    const bicycle = readBicycle(tx);

    if (!bicycle) {
        return null;
    }

    return {
        bicycle,

        components:
            readComponents(tx, bicycle.id),

        replacementHistory:
            readReplacementHistory(tx, bicycle.id),

        serviceHistory:
            readServiceRecords(tx, bicycle.id),
    };
}

function requireGarage(
    tx: GarageTransaction,
): GarageData {
    const garage = readGarage(tx);

    if (!garage) {
        throw new Error(
            'Persisted Garage is unavailable.',
        );
    }

    return garage;
}

export async function getGarage(): Promise<GarageData | null> {
    return getDatabase().transaction(
        (tx) => readGarage(tx),
    );
}