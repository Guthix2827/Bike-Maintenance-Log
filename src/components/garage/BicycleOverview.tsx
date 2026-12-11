import {
    View,
    StyleSheet,
} from 'react-native';

import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppButton } from '@/components/ui/AppButton';
import { IconButton } from '@/components/ui/IconButton';
import { InfoRow } from '@/components/ui/InfoRow';
import { Divider } from '@/components/ui/Divider';

import type { Bicycle } from '@/types/bicycle';

import { formatDate } from '@/types/garage';

import {
    colors,
    spacing,
} from '@/theme';

import { useLocalization } from '@/localization';

type BicycleOverviewProps = {
    bicycle: Bicycle;
    onEdit: () => void;
    onRecordService: () => void;
};

export function BicycleOverview({
                                    bicycle,
                                    onEdit,
                                    onRecordService,
                                }: BicycleOverviewProps) {
    const { locale, direction } = useLocalization();

    const mileage =
        bicycle.totalMileageKm.toLocaleString(
            locale === 'he' ? 'he-IL' : 'en-US',
        );

    return (
        <Card style={styles.card}>
            <View
                style={[
                    styles.header,
                    { direction },
                ]}
            >
                <AppText
                    accessibilityRole="header"
                    style={styles.name}
                >
                    {bicycle.name}
                </AppText>

                <IconButton
                    icon="edit"
                    variant="muted"
                    accessibilityLabel="Edit bicycle"
                    onPress={onEdit}
                    style={styles.editButton}
                />
            </View>

            <Divider />

            <View>
                <InfoRow
                    label="Brand"
                    value={bicycle.brand || 'Unknown'}
                />

                <InfoRow
                    label="Model"
                    value={bicycle.model || 'Unknown'}
                />

                <InfoRow
                    label="Purchase date"
                    value={
                        bicycle.purchasedAt
                            ? formatDate(
                                bicycle.purchasedAt,
                            )
                            : 'Unknown'
                    }
                />
            </View>

            <Divider />

            <View
                accessible
                accessibilityLabel={
                    `Total mileage: ${mileage} kilometers`
                }
                style={[
                    styles.mileageRow,
                    { direction },
                ]}
            >
                <AppText
                    color={colors.textSecondary}
                    style={styles.mileageLabel}
                >
                    Total mileage
                </AppText>

                <View style={styles.mileageValue}>
                    <AppText
                        variant="metric"
                        color={colors.primary}
                    >
                        {mileage}
                    </AppText>

                    <AppText
                        variant="caption"
                        color={colors.textSecondary}
                    >
                        km
                    </AppText>
                </View>
            </View>

            {!!bicycle.notes && (
                <>
                    <Divider />

                    <View style={styles.notes}>
                        <AppText
                            variant="caption"
                            color={colors.textSecondary}
                        >
                            Notes
                        </AppText>

                        <AppText>
                            {bicycle.notes}
                        </AppText>
                    </View>
                </>
            )}

            <AppButton
                title="Record service"
                icon="maintenance"
                onPress={onRecordService}
            />
        </Card>
    );
}

const styles = StyleSheet.create({
    card: {
        gap: spacing.md,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },

    name: {
        flex: 1,
        fontSize: 16,
        fontWeight: '500',
    },

    editButton: {
        borderWidth: 1,
        borderColor: colors.primaryTrack,
    },

    mileageRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: spacing.sm,
    },

    mileageLabel: {
        flexShrink: 1,
    },

    mileageValue: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: spacing.xs,
    },

    notes: {
        gap: spacing.xs,
    },
});