import type {
    ComponentType,
    ReactNode,
} from 'react';

import { SettingsProvider } from './SettingsContext';
import { GarageProvider } from './GarageContext';
import { ExpenseProvider } from './ExpenseContext';

type ProviderProps = {
    children: ReactNode;
};

const providers: ComponentType<ProviderProps>[] = [
    SettingsProvider,
    GarageProvider,
    ExpenseProvider,
];

export function AppProviders({children}: ProviderProps) {
    return providers.reduceRight<ReactNode>(
        (children, Provider) => (
            <Provider>
                {children}
            </Provider>
        ),
        children,
    );
}