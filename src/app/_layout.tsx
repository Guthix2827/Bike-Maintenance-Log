import { ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { AppProviders } from '@/context/AppProviders';
import { RootNavigator } from '@/navigation/RootNavigator';
import { navigationTheme } from '@/theme/navigationTheme';

export default function RootLayout() {
    return (
        <AppProviders>
            <ThemeProvider value={navigationTheme}>
                <StatusBar style="light" />
                <RootNavigator />
            </ThemeProvider>
        </AppProviders>
    );
}