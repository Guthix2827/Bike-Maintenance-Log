import type { ReactNode } from 'react';

import { SettingsProvider } from './SettingsContext';
import { GarageProvider } from './GarageContext';
import { ExpenseProvider } from './ExpenseContext';

type ProviderProps = {
    children: ReactNode;
};

export function AppProviders({children}: ProviderProps) {
    return (
        <SettingsProvider>
            <GarageProvider>
                <ExpenseProvider>
                    {children}
                </ExpenseProvider>
            </GarageProvider>
        </SettingsProvider>
    );
}