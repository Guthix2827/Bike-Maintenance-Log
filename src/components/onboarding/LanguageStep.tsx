import { Alert, View, StyleSheet } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { SelectField } from '@/components/ui/SelectField';
import { useSettings } from '@/context/SettingsContext';
import { locales, type AppLocale, useLocalization } from '@/localization';
import { colors, spacing, typography } from '@/theme';

const languageOptions = (Object.keys(locales) as AppLocale[]).map(locale => ({
    value: locale,
    label: locales[locale].nativeName,
}));

export function LanguageStep({ testID = 'onboarding-language' }: { testID?: string }) {
    const { settings, updateLocale, isSaving } = useSettings();
    const { t, direction } = useLocalization();

    async function selectLocale(locale: AppLocale) {
        if (locale !== settings.locale && !(await updateLocale(locale))) {
            Alert.alert(t('setup.languageError'));
        }
    }

    return (
        <View style={[styles.container, { direction }]}>
            <View style={styles.heading}>
                <AppText variant="h1" accessibilityRole="header" color={colors.textStrong} style={styles.title}>
                    {t('language.title')}
                </AppText>
                <AppText color={colors.textSecondary} style={styles.description}>
                    {t('language.description')}
                </AppText>
            </View>
            <SelectField
                testID={testID}
                value={settings.locale}
                options={languageOptions}
                accessibilityLabel={t('language.description')}
                disabled={isSaving}
                onChange={value => {
                    if (languageOptions.some(option => option.value === value)) {
                        void selectLocale(value as AppLocale);
                    }
                }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { gap: spacing.md },
    heading: { gap: spacing.smPlus, paddingTop: spacing.xsPlus },
    title: { ...typography.onboardingTitle, includeFontPadding: false },
    description: {
        fontSize: typography.bodySmall.fontSize,
        lineHeight: typography.bodySmall.lineHeight,
        includeFontPadding: false,
    },
});
