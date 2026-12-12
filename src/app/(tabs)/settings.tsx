import { useRouter } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { Divider } from '@/components/ui/Divider';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { SettingsRow } from '@/components/settings/SettingsRow';
import { useCurrency } from '@/hooks/useCurrency';
import { spacing } from '@/theme';
import { locales, useLocalization } from '@/localization';

export default function SettingsScreen() {
    const router = useRouter();
    const { t, locale } = useLocalization();
    const currency = useCurrency();

    return (
        <Screen testID="settings-screen">
            {/* Preferences */}
            <View style={[styles.section, styles.firstSection]}>
                <SectionHeader title={t('setup.preferences')} />
                <Card style={styles.card}>
                    <SettingsRow
                        testID="settings-language"
                        title={t('language.title')}
                        description={locales[locale].nativeName}
                        icon="language"
                        onPress={() => router.push('/settings/language')}
                    />
                    <Divider />
                    <SettingsRow
                        testID="settings-maintenance"
                        title={t('setup.maintenance')}
                        description={t('setup.maintenanceDescription')}
                        icon="maintenance"
                        onPress={() => router.push('/settings/maintenance')}
                    />
                    <Divider />
                    <SettingsRow
                        testID="settings-currency"
                        title={t('setup.currency')}
                        description={`${currency.code} (${currency.symbol})`}
                        icon="coins"
                        currency
                    />
                </Card>
            </View>
            {/* Data */}
            <View style={styles.section}>
                <SectionHeader title={t('setup.data')} />
                <Card style={styles.card}>
                    <SettingsRow
                        testID="settings-backup"
                        title={t('setup.backup')}
                        description={t('setup.backupDescription')}
                        icon="database"
                        onPress={() => router.push('/settings/backup')}
                    />
                </Card>
            </View>
            {/* Application */}
            <View style={styles.section}>
                <SectionHeader title={t('setup.application')} />
                <Card style={styles.card}>
                    <SettingsRow
                        testID="settings-about"
                        title={t('setup.about')}
                        description={t('setup.aboutDescription')}
                        icon="info"
                        onPress={() => router.push('/settings/about')}
                    />
                    <Divider />
                    <SettingsRow
                        testID="settings-privacy"
                        title={t('setup.privacy')}
                        icon="shield"
                        onPress={() => router.push('/settings/privacy-policy')}
                    />
                </Card>
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    section: { gap: spacing.md },
    card: { paddingVertical: 0, gap: 0 },
    firstSection: { marginTop: spacing.md },
});
