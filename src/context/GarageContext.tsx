import {
    createContext,
    useContext,
    useReducer,
    type PropsWithChildren,
} from 'react';

import { mockGarage } from '@/mocks/garage';

import {
    getTodayDate,
    isValidDate,
    isValidService,
    type GarageData,
    type BikeComponent,
    type ReplacementInput,
    type ServiceInput,
} from '@/types/garage';

import type {
    BicycleUpdateInput,
} from '@/types/dashboard';

type GarageAction =
    | {
    type: 'ADD_KM';
    payload: number;
}
    | {
    type: 'UPDATE_COMPONENT';
    payload: BikeComponent;
}
    | {
    type: 'REPLACE_COMPONENT';
    payload: ReplacementInput;
    recordId: string;
}
    | {
    type: 'ADD_SERVICE';
    payload: ServiceInput;
    recordId: string;
}
    | {
    type: 'UPDATE_BICYCLE';
    payload: BicycleUpdateInput;
};

type GarageContextValue = {
    garage: GarageData;
    addKm: (km: number) => void;
    updateComponent: (
        component: BikeComponent,
    ) => void;
    replaceComponent: (
        input: ReplacementInput,
    ) => void;
    addService: (
        input: ServiceInput,
    ) => boolean;
    updateBicycle: (
        input: BicycleUpdateInput,
    ) => boolean;
};
const GarageContext = createContext<GarageContextValue | null>(
    null,
);

function validComponent(
    component: BikeComponent,
    totalKm: number,
): boolean {
    return (
        (
            component.installedAtKm === null ||
            (
                Number.isFinite(component.installedAtKm) &&
                component.installedAtKm >= 0 &&
                component.installedAtKm <= totalKm
            )
        ) &&
        (
            component.installedAt === null ||
            (
                isValidDate(component.installedAt) &&
                component.installedAt <= getTodayDate()
            )
        )
    );
}

function validBicycleUpdate(
    input: BicycleUpdateInput,
): boolean {
    return (
        input.name.trim().length > 0 &&
        (
            input.purchasedAt === undefined ||
            (
                isValidDate(input.purchasedAt) &&
                input.purchasedAt <= getTodayDate()
            )
        ) &&
        (
            input.purchasePrice === undefined ||
            (
                Number.isFinite(input.purchasePrice) &&
                input.purchasePrice >= 0
            )
        )
    );
}

function garageReducer(
    state: GarageData,
    action: GarageAction,
): GarageData {
    switch (action.type) {
        case 'ADD_KM': {
            const km = action.payload;

            if (!Number.isFinite(km) || km <= 0) {
                return state;
            }

            const totalKm =
                state.bicycle.totalMileageKm + km;

            if (!Number.isFinite(totalKm)) {
                return state;
            }

            return {
                ...state,
                bicycle: {
                    ...state.bicycle,
                    totalMileageKm: totalKm,
                },
            };
        }

        case 'UPDATE_COMPONENT': {
            const component = action.payload;

            if (
                !validComponent(
                    component,
                    state.bicycle.totalMileageKm,
                )
            ) {
                return state;
            }

            return {
                ...state,
                components: state.components.map(
                    (current) =>
                        current.id === component.id
                            ? component
                            : current,
                ),
            };
        }

        case 'REPLACE_COMPONENT': {
            const input = action.payload;

            const previousComponent = state.components.find(
                (component) =>
                    component.id === input.component.id,
            );

            if (!previousComponent) {
                return state;
            }

            const newComponent: BikeComponent = {
                ...input.component,
                installedAt: input.replacedAt,
                installedAtKm: input.replacedAtKm,
            };

            if (
                !validComponent(
                    newComponent,
                    state.bicycle.totalMileageKm,
                ) ||
                (
                    previousComponent.installedAt !== null &&
                    input.replacedAt < previousComponent.installedAt
                ) ||
                (
                    previousComponent.installedAtKm !== null &&
                    input.replacedAtKm <
                    previousComponent.installedAtKm
                ) ||
                (
                    input.cost !== null &&
                    (
                        !Number.isFinite(input.cost) ||
                        input.cost < 0
                    )
                )
            ) {
                return state;
            }

            return {
                ...state,

                components: state.components.map(
                    (component) =>
                        component.id === newComponent.id
                            ? newComponent
                            : component,
                ),

                replacementHistory: [
                    {
                        id: action.recordId,
                        componentId: newComponent.id,
                        previousComponent,
                        newComponent,
                        replacedAt: input.replacedAt,
                        replacedAtKm: input.replacedAtKm,
                        method: input.method,
                        cost: input.cost,
                        notes: input.notes,
                    },
                    ...state.replacementHistory,
                ],
            };
        }

        case 'ADD_SERVICE': {
            const input = action.payload;

            if (!isValidService(input, state)) {
                return state;
            }

            return {
                ...state,

                serviceHistory: [
                    {
                        ...input,
                        id: action.recordId,
                        description: input.description.trim(),
                        notes: input.notes?.trim() || undefined,
                    },
                    ...state.serviceHistory,
                ],
            };
        }

        case 'UPDATE_BICYCLE': {
            const input = action.payload;

            if (!validBicycleUpdate(input)) {
                return state;
            }

            return {
                ...state,

                bicycle: {
                    ...state.bicycle,

                    name: input.name.trim(),
                    brand: input.brand.trim(),
                    model: input.model.trim(),

                    serialNumber:
                        input.serialNumber?.trim() || undefined,

                    purchasedAt: input.purchasedAt,
                    purchasePrice: input.purchasePrice,

                    notes:
                        input.notes?.trim() || undefined,
                },
            };
        }

        default:
            return state;
    }
}

export function GarageProvider({
                                   children,
                               }: PropsWithChildren) {
    const [garage, dispatch] = useReducer(
        garageReducer,
        mockGarage,
    );

    const addKm = (km: number) => {
        dispatch({
            type: 'ADD_KM',
            payload: km,
        });
    };

    const updateComponent = (component: BikeComponent) => {
        dispatch({
            type: 'UPDATE_COMPONENT',
            payload: component,
        });
    };

    const replaceComponent = (input: ReplacementInput) => {
        dispatch({
            type: 'REPLACE_COMPONENT',
            payload: input,
            recordId: `${Date.now()}-${Math.random()
                .toString(36)
                .slice(2)}`,
        });
    };

    const addService = (
        input: ServiceInput,
    ): boolean => {
        if (!isValidService(input, garage)) {
            return false;
        }

        dispatch({
            type: 'ADD_SERVICE',
            payload: input,
            recordId: `${Date.now()}-${Math.random()
                .toString(36)
                .slice(2)}`,
        });

        return true;
    };

    const updateBicycle = (
        input: BicycleUpdateInput,
    ): boolean => {
        if (!validBicycleUpdate(input)) {
            return false;
        }

        dispatch({
            type: 'UPDATE_BICYCLE',
            payload: input,
        });

        return true;
    };

    return (
        <GarageContext.Provider
            value={{
                garage,
                addKm,
                updateComponent,
                replaceComponent,
                addService,
                updateBicycle
            }}
        >
            {children}
        </GarageContext.Provider>
    );
}

export function useGarage() {
    const context = useContext(GarageContext);

    if (!context) {
        throw new Error(
            'useGarage must be used within GarageProvider',
        );
    }

    return context;
}