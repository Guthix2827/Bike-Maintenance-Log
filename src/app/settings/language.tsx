import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { LanguageStep } from '@/components/onboarding/LanguageStep';
import { useLocalization } from '@/localization';
import { useRouter } from 'expo-router';

export default function LanguageScreen() {
    const { t } = useLocalization();
    const router = useRouter();
    return (
        <Screen>
            <ScreenHeader title={t('language.title')} variant="secondary" onBack={() => router.back()} />
            <LanguageStep />
        </Screen>
    );
}
