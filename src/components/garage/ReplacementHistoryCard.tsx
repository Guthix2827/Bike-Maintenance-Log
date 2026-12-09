import { View, StyleSheet } from 'react-native';
import { History } from 'lucide-react-native';

import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { InfoRow } from '@/components/ui/InfoRow';

import {
    formatDate,
    formatKm,
    getComponentKm,
    type ReplacementRecord,
} from '@/types/garage';

import { colors, spacing, radius } from '@/theme';

type ReplacementHistoryCardProps = {
    record: ReplacementRecord;
};

export function ReplacementHistoryCard({
                                           record,
                                       }: ReplacementHistoryCardProps) {
    const distanceInService = getComponentKm(
        record.previousComponent,
        record.replacedAtKm,
    );

    return (
        <Card style={styles.card}>
            <View style={styles.header}>
                <View style={styles.icon}>
                    <History
                        size={24}
                        color={colors.primary}
                    />
                </View>

                <View style={styles.flex}>
                    <AppText variant="h3">
                        Component replaced
                    </AppText>

                    <AppText
                        variant="caption"
                        color={colors.textSecondary}
                    >
                        {formatDate(record.replacedAt)}
                    </AppText>
                </View>
            </View>

            <View style={styles.divider} />

            <InfoRow
                label="Previous installation"
                value={formatDate(
                    record.previousComponent.installedAt,
                )}
            />

            <InfoRow
                label="Distance in service"
                value={formatKm(distanceInService)}
            />

            <InfoRow
                label="Replaced at"
                value={formatKm(record.replacedAtKm)}
            />

            <InfoRow
                label="Installed by"
                value={
                    record.method === 'self'
                        ? 'Self-installed'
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