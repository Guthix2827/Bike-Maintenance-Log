import { Stack } from 'expo-router';

import { colors } from '@/theme';
import { useReducedMotion } from '@/hooks/useReducedMotion';

import { OnboardingGuard } from './OnboardingGuard';

export function RootNavigator() {
    const reduceMotion = useReducedMotion();
    return (
        <>
            <Stack
                screenOptions={{
                    headerShown: false,
                    animation: reduceMotion
                        ? 'none'
                        : 'default',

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