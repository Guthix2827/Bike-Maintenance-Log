import {
    DarkTheme,
    ThemeProvider,
    Stack,
} from 'expo-router';

import { StatusBar } from 'expo-status-bar';

import { colors } from '@/theme';

import { GarageProvider } from '@/context/GarageContext';
import { ExpenseProvider } from '@/context/ExpenseContext';

const automotiveTheme = {
    ...DarkTheme,

    colors: {
        ...DarkTheme.colors,

        primary: colors.primary,
        background: colors.background,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
        notification: colors.danger,
    },
};

export default function RootLayout() {
    return (
        <GarageProvider>
            <ExpenseProvider>
                <ThemeProvider value={automotiveTheme}>
                    <StatusBar style="light" />

                    <Stack
                        screenOptions={{
                            headerShown: false,

                            contentStyle: {
                                backgroundColor:
                                colors.background,
                            },
                        }}
                    >
                        <Stack.Screen name="(tabs)" />

                        <Stack.Screen
                            name="garage/add-km"
                            options={{
                                presentation: 'modal',
                            }}
                        />
                    </Stack>
                </ThemeProvider>
            </ExpenseProvider>
        </GarageProvider>
    );
}