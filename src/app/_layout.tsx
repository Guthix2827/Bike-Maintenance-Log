import { useFonts } from 'expo-font';
import { fontAssets } from '@/theme/fonts';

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

import {
    LocalizationProvider,
} from '@/localization';

void SplashScreen.preventAutoHideAsync()
    .catch(console.error);

export default function RootLayout() {
    const [fontsLoaded, fontError] =
        useFonts(fontAssets);

    useEffect(() => {
        cleanupReportCache();
    }, []);

    useEffect(() => {
        if (fontError) {
            console.error(
                'Font loading failed:',
                fontError,
            );
        }
    }, [fontError]);

    if (!fontsLoaded && !fontError) {
        return null;
    }

    return (
        <LocalizationProvider>
            <ThemeProvider value={navigationTheme}>
                <StatusBar style="dark" />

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
        </LocalizationProvider>
    );
}