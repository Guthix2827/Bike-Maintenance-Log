import type { PropsWithChildren } from 'react';
import { LocalizationProvider } from '@/localization';
import { SettingsProvider, useSettings } from './SettingsContext';
import { GarageProvider } from './GarageContext';
import { ExpenseProvider } from './ExpenseContext';
import type { AppSettings } from '@/types/settings';
import type { GarageData } from '@/types/garage';
import type { Expense } from '@/types/expense';

type AppProvidersProps = PropsWithChildren<{
    initialSettings: AppSettings;
    initialGarage: GarageData | null;
    initialExpenses: Expense[];
}>;

function SettingsLocalization({ children }: PropsWithChildren) {
    const { settings } = useSettings();
    return <LocalizationProvider locale={settings.locale}>{children}</LocalizationProvider>;
}

export function AppProviders({ children, initialSettings, initialGarage, initialExpenses }: AppProvidersProps) {
    return (
        <SettingsProvider initialSettings={initialSettings}>
            <SettingsLocalization>
                <GarageProvider initialGarage={initialGarage}>
                    <ExpenseProvider initialExpenses={initialExpenses}>{children}</ExpenseProvider>
                </GarageProvider>
            </SettingsLocalization>
        </SettingsProvider>
    );
}
