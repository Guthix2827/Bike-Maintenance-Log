import { useMemo } from 'react';

import { useSettings } from '@/context/SettingsContext';

import {
    getCurrencyConfig,
} from '@/config/currency';

export function useCurrency() {
    const { settings } = useSettings();

    return useMemo(
        () => getCurrencyConfig(settings.currency),
        [settings.currency],
    );
}