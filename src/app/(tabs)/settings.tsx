import { useRouter } from 'expo-router';
import {
    View,
    StyleSheet,
    Alert,
} from 'react-native';

import {
    Wrench,
    Coins,
    Info,
} from 'lucide-react-native';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';

import {
    SettingsRow,
} from '@/components/settings/SettingsRow';

import { currencyConfig } from '@/config/currency';
import { colors, spacing } from '@/theme';

export default function SettingsScreen() {
    const router = useRouter();
    return (
        <Screen>
            {/* Header */}
            <AppText variant="h1">
                Settings
            </AppText>

            {/* Preferences */}
            <View style={styles.section}>
                <AppText
                    variant="caption"
                    color={colors.textSecondary}
                >
                    Preferences
                </AppText>

                <Card style={styles.card}>
                    <SettingsRow
                        title="Maintenance intervals"
                        description="Customize component reminders"
                        icon={Wrench}
                        onPress={() =>
                            router.push('/settings/maintenance')
                        }
                    />

                    <View style={styles.divider} />

                    <SettingsRow
                        title="Currency"
                        description={
                            `${currencyConfig.code} (${currencyConfig.symbol})`
                        }
                        icon={Coins}
                    />
                </Card>
            </View>

            {/* Application */}
            <View style={styles.section}>
                <AppText
                    variant="caption"
                    color={colors.textSecondary}
                >
                    Application
                </AppText>

                <Card style={styles.card}>
                    <SettingsRow
                        title="About"
                        description="Application information"
                        icon={Info}
                        onPress={() =>
                            router.push('/settings/about')
                        }
                    />
                </Card>
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    section: {
        gap: spacing.sm,
    },

    card: {
        paddingVertical: spacing.xs,
    },

    divider: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: colors.divider,
        marginVertical: spacing.xs,
    },
});