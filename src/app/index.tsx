import { Redirect } from 'expo-router';
import { useSettings } from '@/context/SettingsContext';

export default function IndexScreen() {
    const { settings } = useSettings();

    if (!settings.onboardingCompleted) {
        return <Redirect href="/onboarding" />;
    }

    return <Redirect href="/(tabs)/home" />;
}
