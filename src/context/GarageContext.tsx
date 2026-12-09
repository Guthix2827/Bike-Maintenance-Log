import {
    createContext,
    useContext,
    useState,
    useRef,
    type PropsWithChildren,
} from 'react';

import * as garageRepository
    from '@/repositories/garageRepository';

import {
    createDefaultGarage,
} from '@/constants/defaultGarage';

import {
    developmentConfig,
} from '@/config/development';

import {
    mockGarage,
} from '@/mocks/garage';

import type {
    GarageData,
    BikeComponent,
    ReplacementInput,
    ServiceInput,
} from '@/types/garage';

import type {
    BicycleUpdateInput,
} from '@/types/bicycle';

type GarageContextValue = {
    garage: GarageData;

    isSaving: boolean;

    addKm: (
        km: number,
    ) => Promise<boolean>;

    updateBicycle: (
        input: BicycleUpdateInput,
    ) => Promise<boolean>;

    updateComponent: (
        component: BikeComponent,
    ) => Promise<boolean>;

    replaceComponent: (
        input: ReplacementInput,
    ) => Promise<boolean>;

    addService: (
        input: ServiceInput,
    ) => Promise<boolean>;
};

type GarageProviderProps = PropsWithChildren<{
    initialGarage: GarageData | null;
}>;

const GarageContext =
    createContext<GarageContextValue | null>(
        null,
    );

function initializeGarage(
    persistedGarage: GarageData | null,
): GarageData {
    if (persistedGarage) {
        return persistedGarage;
    }

    if (developmentConfig.useMockData) {
        return mockGarage;
    }

    return createDefaultGarage();
}

export function GarageProvider({
                                   children,
                                   initialGarage,
                               }: GarageProviderProps) {
    const [garage, setGarage] =
        useState<GarageData>(
            () => initializeGarage(initialGarage),
        );

    const [isSaving, setIsSaving] =
        useState(false);

    const savingRef = useRef(false);

    async function persistGarage(
        operation: () => Promise<GarageData>,
    ): Promise<boolean> {
        if (savingRef.current) {
            return false;
        }

        savingRef.current = true;

        setIsSaving(true);

        try {
            const persistedGarage =
                await operation();

            setGarage(persistedGarage);

            return true;
        } catch (error) {
            console.error(
                'Failed to persist Garage:',
                error,
            );

            return false;
        } finally {
            savingRef.current = false;

            setIsSaving(false);
        }
    }

    function addKm(
        km: number,
    ): Promise<boolean> {
        return persistGarage(
            () => garageRepository.addMileage(km),
        );
    }

    function updateBicycle(
        input: BicycleUpdateInput,
    ): Promise<boolean> {
        return persistGarage(
            () => garageRepository.updateBicycle(input),
        );
    }

    function updateComponent(
        component: BikeComponent,
    ): Promise<boolean> {
        return persistGarage(
            () => garageRepository.updateComponent(component),
        );
    }

    function replaceComponent(
        input: ReplacementInput,
    ): Promise<boolean> {
        return persistGarage(
            () => garageRepository.replaceComponent(input),
        );
    }

    function addService(
        input: ServiceInput,
    ): Promise<boolean> {
        return persistGarage(
            () => garageRepository.addService(input),
        );
    }

    return (
        <GarageContext.Provider value={{garage, isSaving, addKm, updateBicycle, updateComponent, replaceComponent, addService}}>
            {children}
        </GarageContext.Provider>
    );
}

export function useGarage(): GarageContextValue {
    const context =
        useContext(GarageContext);

    if (!context) {
        throw new Error(
            'useGarage must be used within GarageProvider',
        );
    }

    return context;
}