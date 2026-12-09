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

import type {
    Expense,
} from '@/types/expense';

type AppProvidersProps = PropsWithChildren<{
    initialSettings: AppSettings;

    initialGarage: GarageData | null;

    initialExpenses: Expense[];
}>;

export function AppProviders({
                                 children,
                                 initialSettings,
                                 initialGarage,
                                 initialExpenses,
                             }: AppProvidersProps) {
    return (
        <SettingsProvider initialSettings={initialSettings}>
            <GarageProvider initialGarage={initialGarage}>
                <ExpenseProvider initialExpenses={initialExpenses}>
                    {children}
                </ExpenseProvider>
            </GarageProvider>
        </SettingsProvider>
    );
}