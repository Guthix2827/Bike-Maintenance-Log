import { View, StyleSheet } from 'react-native';

import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppButton } from '@/components/ui/AppButton';

import type { IconName } from '@/components/ui/iconRegistry';

import { useLocalization } from '@/localization';
import { colors, spacing } from '@/theme';

type ServiceHistorySummaryProps = {
    total: number;
    repairs: number;
    maintenance: number;
    replacements: number;
    onRecordService: () => void;
};

export function ServiceHistorySummary({
                                          total,
                                          repairs,
                                          maintenance,
                                          replacements,
                                          onRecordService,
                                      }: ServiceHistorySummaryProps) {
    const { direction, locale } = useLocalization();

    const format = (value: number) =>
        value.toLocaleString(
            locale === 'he' ? 'he-IL' : 'en-US',
        );

    const statistics: {
        label: string;
        value: number;
        icon: IconName;
    }[] = [
        {
            label: 'Repairs',
            value: repairs,
            icon: 'maintenance',
        },
        {
            label: 'Maintenance',
            value: maintenance,
            icon: 'settings',
        },
        {
            label: 'Replacements',
            value: replacements,
            icon: 'refresh',
        },
    ];

    return (
        <Card style={styles.card}>
            <View
                style={[
                    styles.summary,
                    { direction },
                ]}
            >
                <View style={styles.total}>
                    <AppText
                        color={colors.primary}
                        style={styles.totalValue}
                    >
                        {format(total)}
                    </AppText>

                    <AppText
                        color={colors.textSecondary}
                        style={styles.totalLabel}
                    >
                        Total service records
                    </AppText>
                </View>

                <View style={styles.statistics}>
                    {statistics.map((item) => (
                        <View
                            key={item.label}
                            style={styles.statistic}
                        >
                            <AppIcon
                                name={item.icon}
                                size={30}
                                color={colors.primary}
                            />

                            <AppText
                                style={styles.statisticLabel}
                            >
                                {item.label}
                            </AppText>

                            <AppText
                                color={colors.primary}
                                style={styles.statisticValue}
                            >
                                {format(item.value)}
                            </AppText>
                        </View>
                    ))}
                </View>
            </View>

            <AppButton
                title="Record service"
                icon="maintenance"
                segmented
                onPress={onRecordService}
            />
        </Card>
    );
}

const styles = StyleSheet.create({
    card: {
        gap: 18,
    },

    summary: {
        flexDirection: 'row',
        alignItems: 'stretch',
    },

    total: {
        width: '34%',
        justifyContent: 'center',

        paddingEnd: spacing.md,

        borderEndWidth: 1,
        borderEndColor: colors.divider,

        gap: spacing.xs,
    },

    totalValue: {
        fontSize: 44,
        lineHeight: 52,
        fontWeight: '700',
        fontVariant: ['tabular-nums'],
        includeFontPadding: false,
    },

    totalLabel: {
        fontSize: 14,
        lineHeight: 20,
        fontWeight: '500',
        includeFontPadding: false,
    },

    statistics: {
        flex: 1,
        minWidth: 0,

        paddingStart: spacing.md,
        gap: spacing.md,
    },

    statistic: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },

    statisticLabel: {
        flex: 1,
        minWidth: 0,

        fontSize: 14,
        lineHeight: 20,
        fontWeight: '500',
        includeFontPadding: false,
    },

    statisticValue: {
        fontSize: 22,
        lineHeight: 28,
        fontWeight: '600',
        fontVariant: ['tabular-nums'],
        includeFontPadding: false,
    },
});