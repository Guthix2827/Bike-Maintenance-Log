import { useLocalization as useUiLocalization, useLocalization } from '@/localization';
import { View, StyleSheet, Pressable } from 'react-native';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppButton } from '@/components/ui/AppButton';
import { InfoRow } from '@/components/ui/InfoRow';
import { Divider } from '@/components/ui/Divider';
import type { Bicycle } from '@/types/bicycle';
import { formatDate } from '@/types/garage';
import { colors, layout, spacing } from '@/theme';
import { AppIcon } from '@/components/ui/AppIcon';

type BicycleOverviewProps = { bicycle: Bicycle; onEdit: () => void; onRecordService: () => void };

export function BicycleOverview({ bicycle, onEdit, onRecordService }: BicycleOverviewProps) {
    const { t: localize } = useUiLocalization();
    const { locale, direction } = useLocalization();
    const mileage = bicycle.totalMileageKm.toLocaleString(locale === 'he' ? 'he-IL' : 'en-US');

    return (
        <Card style={styles.card}>
            <Pressable
                testID="garage-edit-bicycle"
                style={({ pressed }) => [styles.header, { direction, opacity: pressed ? 0.7 : 1 }]}
                onPress={onEdit}
                accessibilityRole="button"
                accessibilityLabel={`${localize('common.edit')} ${bicycle.name}`}
            >
                <AppText style={styles.name}>{bicycle.name}</AppText>
                <AppIcon name="edit" size="lg" color={colors.textSecondary} />
            </Pressable>
            <Divider />
            <View>
                <InfoRow label={localize('ui.brand')} value={bicycle.brand || localize('review.unknown')} />
                <InfoRow label={localize('ui.model')} value={bicycle.model || localize('review.unknown')} />
                <InfoRow
                    label={localize('ui.purchase_date')}
                    value={
                        bicycle.purchasedAt
                            ? formatDate(bicycle.purchasedAt, localize, locale)
                            : localize('review.unknown')
                    }
                />
            </View>
            <Divider />
            <View
                accessible
                accessibilityLabel={localize('review.total_mileage_a11y', { distance: mileage })}
                style={[styles.mileageRow, { direction }]}
            >
                <AppText color={colors.textSecondary} style={styles.mileageLabel}>
                    {localize('ui.total_mileage')}
                </AppText>
                <View style={styles.mileageValue}>
                    <AppText variant="metric" color={colors.primary}>
                        {mileage}
                    </AppText>
                    <AppText variant="caption" color={colors.textSecondary}>
                        km
                    </AppText>
                </View>
            </View>
            {!!bicycle.notes && (
                <>
                    <Divider />
                    <View style={styles.notes}>
                        <AppText variant="caption" color={colors.textSecondary}>
                            {localize('ui.notes')}
                        </AppText>
                        <AppText>{bicycle.notes}</AppText>
                    </View>
                </>
            )}
            <AppButton
                testID="garage-record-service"
                title={localize('ui.record_service')}
                icon="maintenance"
                onPress={onRecordService}
            />
        </Card>
    );
}

const styles = StyleSheet.create({
    card: { gap: spacing.md },
    header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: layout.minTouchTarget },
    name: { flex: 1, fontSize: 16, fontWeight: '500' },
    editButton: { borderWidth: 1, borderColor: colors.primaryTrack },
    mileageRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: spacing.sm,
    },
    mileageLabel: { flexShrink: 1 },
    mileageValue: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.xs },
    notes: { gap: spacing.xs },
});
