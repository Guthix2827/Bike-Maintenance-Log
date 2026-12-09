import {
    View,
    StyleSheet,
} from 'react-native';

import { Check } from 'lucide-react-native';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { InfoRow } from '@/components/ui/InfoRow';

import {
    getCurrencyConfig,
} from '@/config/currency';

import type {
    CurrencyCode,
} from '@/constants/currencies';

import type {
    MaintenanceSettings,
} from '@/types/settings';

import {
    MAINTENANCE_COMPONENT_FIELDS,
} from '@/types/maintenanceForm';

import {
    colors,
    spacing,
    radius,
} from '@/theme';

type SummaryStepProps = {
    currency: CurrencyCode;
    maintenance: MaintenanceSettings;
};

export function SummaryStep({
                                currency,
                                maintenance,
                            }: SummaryStepProps) {
    const config = getCurrencyConfig(currency);

    return (
        <>
            <View style={styles.hero}>
                <View style={styles.heroIcon}>
                    <Check
                        size={44}
                        color={colors.primary}
                    />
                </View>

                <AppText variant="h1">
                    Ready to go!
                </AppText>

                <AppText
                    color={colors.textSecondary}
                    style={styles.center}
                >
                    Your application preferences
                    are ready.
                </AppText>
            </View>

            <View style={styles.section}>
                <AppText variant="h3">
                    Your preferences
                </AppText>

                <Card style={styles.card}>
                    <InfoRow
                        label="Currency"
                        value={`${config.code} (${config.symbol})`}
                    />

                    <View style={styles.divider} />

                    {MAINTENANCE_COMPONENT_FIELDS.map(
                        ({ id, label }) => (
                            <InfoRow
                                key={id}
                                label={label}
                                value={
                                    `${maintenance.reminderIntervals[id].toLocaleString('en-US')} km`
                                }
                            />
                        ),
                    )}

                    <View style={styles.divider} />

                    <InfoRow
                        label="Warning threshold"
                        value={`${maintenance.warningPercent}%`}
                    />
                </Card>
            </View>

            <AppText color={colors.textSecondary}>
                You can configure your bicycle and
                its components in the Garage after
                setup.
            </AppText>
        </>
    );
}

const styles = StyleSheet.create({
    hero: {
        alignItems: 'center',
        gap: spacing.md,
        paddingVertical: spacing.xl,
    },

    heroIcon: {
        width: 80,
        height: 80,
        borderRadius: radius.full,
        backgroundColor: colors.primaryMuted,
        alignItems: 'center',
        justifyContent: 'center',
    },

    center: {
        textAlign: 'center',
    },

    section: {
        gap: spacing.md,
    },

    card: {
        gap: spacing.md,
    },

    divider: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: colors.divider,
    },
});