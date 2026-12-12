import { DEFAULT_COMPONENTS } from '@/constants/components';
import type { GarageData } from '@/types/garage';
import type { AppLocale } from '@/localization/locales';
import { translate } from '@/localization/translate';

export const DEFAULT_BICYCLE_ID = 'unconfigured-bicycle';

export function createDefaultGarage(locale: AppLocale): GarageData {
    return {
        bicycle: { id: DEFAULT_BICYCLE_ID, name: translate(locale, 'ui.default_bike_name'), totalMileageKm: 0 },
        components: DEFAULT_COMPONENTS.map(component => ({
            id: component.id,
            name: component.name,
            installedAt: null,
            installedAtKm: null,
        })),
        replacementHistory: [],
        serviceHistory: [],
    };
}
