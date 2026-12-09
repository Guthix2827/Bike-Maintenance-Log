import type {
    PropsWithChildren,
} from 'react';

import {
    SettingsProvider,
} from './SettingsContext';

import {
    GarageProvider,
} from './GarageContext';

import {
    ExpenseProvider,
} from './ExpenseContext';

import type {
    AppSettings,
} from '@/types/settings';

import type {
    GarageData,
} from '@/types/garage';

type AppProvidersProps = PropsWithChildren<{
    initialSettings: AppSettings;
    initialGarage: GarageData | null;
}>;

export function AppProviders({
                                 children,
                                 initialSettings,
                                 initialGarage,
                             }: AppProvidersProps) {
    return (
        <SettingsProvider
            initialSettings={initialSettings}
        >
            <GarageProvider
                initialGarage={initialGarage}
            >
                <ExpenseProvider>
                    {children}
                </ExpenseProvider>
            </GarageProvider>
        </SettingsProvider>
    );
}