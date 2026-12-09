import {
    DEFAULT_COMPONENTS,
} from '@/constants/components';

import type {
    GarageData,
} from '@/types/garage';

export const DEFAULT_BICYCLE_ID =
    'unconfigured-bicycle';

export function createDefaultGarage(): GarageData {
    return {
        bicycle: {
            id: DEFAULT_BICYCLE_ID,
            name: 'My bicycle',
            totalMileageKm: 0,
        },
        components: DEFAULT_COMPONENTS.map(
            (component) => ({
                id: component.id,
                name: component.name,
                installedAt: null,
                installedAtKm: null,
            }),
        ),
        replacementHistory: [],
        serviceHistory: [],
    };
}