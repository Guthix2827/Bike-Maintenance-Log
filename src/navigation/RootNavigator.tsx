import { Stack } from 'expo-router';

import { colors } from '@/theme';

import { OnboardingGuard } from './OnboardingGuard';

export function RootNavigator() {
    return (
        <>
            <Stack
                screenOptions={{
                    headerShown: false,

                    contentStyle: {
                        backgroundColor:
                        colors.background,
                    },
                }}
            >
                <Stack.Screen
                    name="index"
                    options={{
                        animation: 'none',
                    }}
                />

                <Stack.Screen
                    name="onboarding"
                    options={{
                        animation: 'none',
                    }}
                />

                <Stack.Screen
                    name="garage/add-km"
                    options={{
                        presentation: 'modal',
                    }}
                />
            </Stack>

            <OnboardingGuard />
        </>
    );
}