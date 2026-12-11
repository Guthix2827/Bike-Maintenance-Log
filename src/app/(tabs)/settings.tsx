import { useRouter } from 'expo-router';

import {
    View,
    StyleSheet,
} from 'react-native';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { Divider } from '@/components/ui/Divider';
import { SectionHeader } from '@/components/ui/SectionHeader';

import {
    SettingsRow,
} from '@/components/settings/SettingsRow';

import { useCurrency } from '@/hooks/useCurrency';

import { spacing } from '@/theme';

export default function SettingsScreen() {
    const router = useRouter();
    const currency = useCurrency();

    return (
        <Screen>
            {/* Preferences */}
            <View style={styles.section}>
                <SectionHeader title="Preferences" />

                <Card style={styles.card}>
                    <SettingsRow
                        title="Maintenance intervals"
                        description="Customize component reminders"
                        icon="maintenance"
                        onPress={() =>
                            router.push('/settings/maintenance')
                        }
                    />

                    <Divider />

                    <SettingsRow
                        title="Currency"
                        description={
                            `${currency.code} (${currency.symbol})`
                        }
                        icon="coins"
                        currency
                    />
                </Card>
            </View>

            {/* Data */}
            <View style={styles.section}>
                <SectionHeader title="Data" />

                <Card style={styles.card}>
                    <SettingsRow
                        title="Backup and restore"
                        description="Export or restore your application data"
                        icon="database"
                        onPress={() =>
                            router.push('/settings/backup')
                        }
                    />
                </Card>
            </View>

            {/* Application */}
            <View style={styles.section}>
                <SectionHeader title="Application" />

                <Card style={styles.card}>
                    <SettingsRow
                        title="About"
                        description="Application information"
                        icon="info"
                        onPress={() =>
                            router.push('/settings/about')
                        }
                    />

                    <Divider />

                    <SettingsRow
                        title="Privacy policy"
                        description="How your data is handled"
                        icon="shield"
                        onPress={() =>
                            router.push('/settings/privacy-policy')
                        }
                    />
                </Card>
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    section: {
        gap: spacing.md,
    },

    card: {
        paddingVertical: 0,
        gap: 0,
    },
});