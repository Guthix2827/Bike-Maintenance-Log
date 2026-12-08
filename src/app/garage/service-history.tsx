import { useState } from 'react';

import {
    View,
    StyleSheet,
    Pressable,
} from 'react-native';

import { useRouter } from 'expo-router';

import {
    ArrowLeft,
    History,
    Plus,
} from 'lucide-react-native';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppButton } from '@/components/ui/AppButton';
import { SelectField } from '@/components/ui/SelectField';

import {
    ServiceHistoryCard,
} from '@/components/garage/ServiceHistoryCard';

import { useGarage } from '@/context/GarageContext';

import {
    getServiceHistory,
    getServiceComponentName,
    type ServiceHistoryEntry,
} from '@/types/garage';

import { colors, spacing } from '@/theme';
import {currencyConfig} from "@/config/currency";

type HistoryFilter =
    | 'all'
    | ServiceHistoryEntry['type'];

export default function ServiceHistoryScreen() {
    const router = useRouter();

    const { garage } = useGarage();

    const [filter, setFilter] =
        useState<HistoryFilter>('all');

    const history = getServiceHistory(garage);

    const filteredHistory = history.filter(
        (record) =>
            filter === 'all' ||
            record.type === filter,
    );

    const totalCost = history.reduce(
        (total, record) =>
            total + (record.cost ?? 0),
        0,
    );

    const unknownCosts = history.filter(
        (record) => record.cost === null,
    ).length;

    const repairCount = history.filter(
        (record) => record.type === 'repair',
    ).length;

    const maintenanceCount = history.filter(
        (record) => record.type === 'maintenance',
    ).length;

    const replacementCount = history.filter(
        (record) => record.type === 'replacement',
    ).length;

    return (
        <Screen>
            <View style={styles.header}>
                <Pressable
                    style={styles.backButton}
                    onPress={() => router.back()}
                    accessibilityRole="button"
                    accessibilityLabel="Go back"
                >
                    <ArrowLeft
                        size={24}
                        color={colors.text}
                    />
                </Pressable>

                <AppText
                    variant="h1"
                    style={styles.flex}
                >
                    Service history
                </AppText>
            </View>

            <Card style={styles.summary}>
                <AppText color={colors.textSecondary}>
                    Total recorded service costs
                </AppText>

                <AppText
                    variant="display"
                    color={colors.primary}
                >
                    ${currencyConfig.symbol}{totalCost.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2,})}
                </AppText>

                {unknownCosts > 0 && (
                    <AppText
                        variant="caption"
                        color={colors.textSecondary}
                    >
                        {unknownCosts} record(s) with unknown cost
                    </AppText>
                )}

                <View style={styles.divider} />

                <View style={styles.statistics}>
                    {[
                        {
                            label: 'Repairs',
                            value: repairCount,
                        },
                        {
                            label: 'Maintenance',
                            value: maintenanceCount,
                        },
                        {
                            label: 'Replacements',
                            value: replacementCount,
                        },
                    ].map((item) => (
                        <View
                            key={item.label}
                            style={styles.statistic}
                        >
                            <AppText variant="metric">
                                {item.value}
                            </AppText>

                            <AppText
                                variant="caption"
                                color={colors.textSecondary}
                            >
                                {item.label}
                            </AppText>
                        </View>
                    ))}
                </View>
            </Card>

            <SelectField
                label="Filter history"
                value={filter}
                onChange={(value) =>
                    setFilter(value as HistoryFilter)
                }
                options={[
                    {
                        label: 'All service types',
                        value: 'all',
                    },
                    {
                        label: 'Repairs',
                        value: 'repair',
                    },
                    {
                        label: 'Maintenance',
                        value: 'maintenance',
                    },
                    {
                        label: 'Replacements',
                        value: 'replacement',
                    },
                ]}
            />

            {filteredHistory.length === 0 ? (
                <Card style={styles.empty}>
                    <History
                        size={36}
                        color={colors.textMuted}
                    />

                    <AppText variant="h3">
                        No service records
                    </AppText>

                    <AppText
                        color={colors.textSecondary}
                        style={styles.centered}
                    >
                        {history.length === 0
                            ? 'Repairs, maintenance and component replacements will appear here.'
                            : 'No records match the selected filter.'}
                    </AppText>
                </Card>
            ) : (
                <View style={styles.records}>
                    {filteredHistory.map((record) => (
                        <ServiceHistoryCard
                            key={`${record.type}-${record.id}`}
                            record={record}
                            componentName={
                                getServiceComponentName(
                                    garage,
                                    record.componentId,
                                )
                            }
                        />
                    ))}
                </View>
            )}

            <AppButton
                title="Record service"
                icon={Plus}
                onPress={() =>
                    router.push('/garage/service-form')
                }
            />
        </Screen>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },

    backButton: {
        width: 48,
        height: 48,
        alignItems: 'center',
        justifyContent: 'center',
    },

    flex: {
        flex: 1,
    },

    summary: {
        gap: spacing.sm,
    },

    divider: {
        height: 1,
        backgroundColor: colors.divider,
        marginVertical: spacing.sm,
    },

    statistics: {
        flexDirection: 'row',
        gap: spacing.sm,
    },

    statistic: {
        flex: 1,
        gap: spacing.xs,
    },

    records: {
        gap: spacing.md,
    },

    empty: {
        alignItems: 'center',
        paddingVertical: spacing.xxl,
        gap: spacing.md,
    },

    centered: {
        textAlign: 'center',
    },
});