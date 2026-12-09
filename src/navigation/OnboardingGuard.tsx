import { useEffect } from 'react';

import {
    useRouter,
    usePathname,
    useRootNavigationState,
} from 'expo-router';

import { useSettings } from '@/context/SettingsContext';

export function OnboardingGuard() {
    const router = useRouter();
    const pathname = usePathname();

    const navigationState =
        useRootNavigationState();

    const { settings } = useSettings();

    const { onboardingCompleted } = settings;

    const isNavigationReady =
        Boolean(navigationState?.key);

    const isEntryRoute =
        pathname === '/';

    const isOnboardingRoute =
        pathname === '/onboarding';

    useEffect(() => {
        if (!isNavigationReady || isEntryRoute) {
            return;
        }

        if (!onboardingCompleted && !isOnboardingRoute) {
            router.replace('/onboarding');

            return;
        }

        if (onboardingCompleted && isOnboardingRoute) {
            router.replace('/(tabs)/home');
        }
    }, [
        isNavigationReady,
        isEntryRoute,
        isOnboardingRoute,
        onboardingCompleted,
        router,
    ]);

    return null;
}