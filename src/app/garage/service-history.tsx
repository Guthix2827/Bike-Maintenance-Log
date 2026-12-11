import { useState } from 'react';

import {
    View,
    StyleSheet,
} from 'react-native';

import { useRouter } from 'expo-router';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SelectField } from '@/components/ui/SelectField';

import {
    ServiceHistoryCard,
} from '@/components/garage/ServiceHistoryCard';

import {
    ServiceHistorySummary,
} from '@/components/garage/ServiceHistorySummary';

import { useGarage } from '@/context/GarageContext';
import { useLocalization } from '@/localization';

import {
    getServiceHistory,
    getServiceComponentName,
    type ServiceHistoryEntry,
} from '@/types/garage';

import { colors, spacing } from '@/theme';

type HistoryFilter =
    | 'all'
    | ServiceHistoryEntry['type'];

const filterOptions: {
    label: string;
    value: HistoryFilter;
}[] = [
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
];

export default function ServiceHistoryScreen() {
    const router = useRouter();

    const { garage } = useGarage();
    const { direction } = useLocalization();

    const [filter, setFilter] =
        useState<HistoryFilter>('all');

    const history = getServiceHistory(garage);

    const filteredHistory = history.filter(
        (record) =>
            filter === 'all' ||
            record.type === filter,
    );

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
            <ScreenHeader
                title="Service history"
                variant="secondary"
                onBack={() => router.back()}
            />

            <ServiceHistorySummary
                total={history.length}
                repairs={repairCount}
                maintenance={maintenanceCount}
                replacements={replacementCount}
                onRecordService={() =>
                    router.push('/garage/service-form')
                }
            />

            <View style={styles.section}>
                <View
                    style={[
                        styles.filterHeader,
                        { direction },
                    ]}
                >
                    <AppIcon
                        name="filter"
                        size={24}
                        color={colors.primary}
                    />

                    <AppText
                        variant="h3"
                        accessibilityRole="header"
                    >
                        Filter records
                    </AppText>
                </View>

                <SelectField
                    label=""
                    accessibilityLabel="Filter records"
                    variant="surface"
                    value={filter}
                    onChange={(value) =>
                        setFilter(value as HistoryFilter)
                    }
                    options={filterOptions}
                />

                {filteredHistory.length === 0 ? (
                    <Card style={styles.empty}>
                        <AppIcon
                            name="maintenance"
                            size={42}
                            color={colors.textMuted}
                        />

                        <AppText
                            variant="h3"
                            style={styles.centered}
                        >
                            No service records
                        </AppText>

                        <AppText
                            color={colors.textSecondary}
                            style={styles.emptyDescription}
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
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    section: {
        gap: spacing.md,
    },

    filterHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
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

    emptyDescription: {
        fontSize: 13,
        lineHeight: 20,
        textAlign: 'center',
        includeFontPadding: false,
    },
});