import { View, StyleSheet } from 'react-native';

import {
    Wrench,
    History,
    Settings,
} from 'lucide-react-native';

import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { InfoRow } from '@/components/ui/InfoRow';

import {
    formatDate,
    formatKm,
    type ServiceHistoryEntry,
} from '@/types/garage';

import { colors, spacing, radius } from '@/theme';
import {currencyConfig} from "@/config/currency";

type ServiceHistoryCardProps = {
    record: ServiceHistoryEntry;
    componentName: string;
};

export function ServiceHistoryCard({
                                       record,
                                       componentName,
                                   }: ServiceHistoryCardProps) {
    const Icon =
        record.type === 'replacement'
            ? History
            : record.type === 'maintenance'
                ? Settings
                : Wrench;

    const typeLabel =
        record.type === 'replacement'
            ? 'Replacement'
            : record.type === 'maintenance'
                ? 'Maintenance'
                : 'Repair';

    return (
        <Card style={styles.card}>
            <View style={styles.header}>
                <View style={styles.icon}>
                    <Icon
                        size={24}
                        color={colors.primary}
                    />
                </View>

                <View style={styles.flex}>
                    <AppText variant="h3">
                        {record.description}
                    </AppText>

                    <AppText
                        variant="caption"
                        color={colors.textSecondary}
                    >
                        {formatDate(record.date)}
                    </AppText>
                </View>

                <AppText variant="label">
                    {record.cost === null
                        ? 'Unknown'
                        : record.cost === 0
                            ? 'Free'
                            : `${currencyConfig.symbol}${record.cost.toFixed(2)}`
                    }
                </AppText>
            </View>

            <View style={styles.divider} />

            <InfoRow
                label="Type"
                value={typeLabel}
            />

            <InfoRow
                label="Component"
                value={componentName}
            />

            <InfoRow
                label="Total km at service"
                value={formatKm(record.km)}
            />

            <InfoRow
                label="Performed by"
                value={
                    record.method === 'self'
                        ? 'Self'
                        : 'Repair shop'
                }
            />

            {record.notes && (
                <>
                    <View style={styles.divider} />

                    <AppText
                        variant="caption"
                        color={colors.textSecondary}
                    >
                        Notes
                    </AppText>

                    <AppText>
                        {record.notes}
                    </AppText>
                </>
            )}
        </Card>
    );
}

const styles = StyleSheet.create({
    card: {
        gap: spacing.sm,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },

    flex: {
        flex: 1,
    },

    icon: {
        width: 44,
        height: 44,
        borderRadius: radius.md,
        backgroundColor: colors.surfaceElevated,
        alignItems: 'center',
        justifyContent: 'center',
    },

    divider: {
        height: 1,
        backgroundColor: colors.divider,
        marginVertical: spacing.xs,
    },
});