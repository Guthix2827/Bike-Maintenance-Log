import {
    ThemeProvider,
} from 'expo-router';

import {
    StatusBar,
} from 'expo-status-bar';

import * as SplashScreen from 'expo-splash-screen';

import {
    AppProviders,
} from '@/context/AppProviders';

import {
    RootNavigator,
} from '@/navigation/RootNavigator';

import {
    navigationTheme,
} from '@/theme/navigationTheme';

import {
    AppStartup,
} from '@/components/startup/AppStartup';

import { useEffect } from 'react';

import {
    cleanupReportCache,
} from '@/reports/services/annualExpenseReportService';

void SplashScreen.preventAutoHideAsync()
    .catch(console.error);

export default function RootLayout() {
    useEffect(() => {
        cleanupReportCache();
    }, []);
    return (
        <ThemeProvider value={navigationTheme}>
            <StatusBar style="light" />
            <AppStartup>
                {({ settings, garage, expenses }) => (
                    <AppProviders
                        initialSettings={settings}
                        initialGarage={garage}
                        initialExpenses={expenses}
                    >
                        <RootNavigator />
                    </AppProviders>
                )}
            </AppStartup>
        </ThemeProvider>
    );
}