import { View, StyleSheet, Pressable } from 'react-native';
import { Bike, Plus } from 'lucide-react-native';
import { InfoRow } from '@/components/ui/InfoRow';
import { formatDate } from '@/types/garage';

import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { colors, spacing, radius } from '@/theme';
import type { Bicycle } from '@/types/dashboard';
import {currencyConfig} from "@/config/currency";

type BicycleOverviewProps = {
    bicycle: Bicycle;
    onAddKm: () => void;
};

export function BicycleOverview({
                                    bicycle,
                                    onAddKm,
                                }: BicycleOverviewProps) {
    const subtitle = [
        bicycle.brand,
        bicycle.model,
    ]
        .filter((value) => value.trim() !== '')
        .join(' · ');

    const hasPurchaseInformation =
        bicycle.purchasedAt !== undefined ||
        bicycle.purchasePrice !== undefined ||
        Boolean(bicycle.serialNumber);

    return (
        <Card style={styles.card}>
            <View>
                <AppText variant="h2">
                    {bicycle.name}
                </AppText>

                {subtitle !== '' && (
                    <AppText color={colors.textSecondary}>
                        {subtitle}
                    </AppText>
                )}
            </View>

            <View style={styles.divider} />

            <View style={styles.row}>
                <View style={styles.flex}>
                    <AppText
                        variant="caption"
                        color={colors.textSecondary}
                    >
                        Total km
                    </AppText>

                    <AppText variant="display">
                        {bicycle.totalMileageKm.toLocaleString(
                            'en-US',
                        )}

                        <AppText color={colors.textSecondary}>
                            {' km'}
                        </AppText>
                    </AppText>
                </View>

                <Pressable
                    style={({ pressed }) => [
                        styles.button,
                        pressed && styles.pressed,
                    ]}
                    onPress={onAddKm}
                    accessibilityRole="button"
                >
                    <Plus size={20} color={colors.onPrimary} />

                    <AppText
                        variant="label"
                        color={colors.onPrimary}
                    >
                        Add km
                    </AppText>
                </Pressable>
            </View>

            {hasPurchaseInformation && (
                <>
                    <View style={styles.divider} />

                    <View style={styles.details}>
                        {bicycle.purchasedAt && (
                            <InfoRow
                                label="Purchased on"
                                value={formatDate(
                                    bicycle.purchasedAt,
                                )}
                            />
                        )}

                        {bicycle.purchasePrice !== undefined && (
                            <InfoRow
                                label="Purchase price"
                                value={`
                                    ${currencyConfig.symbol}
                                    ${bicycle.purchasePrice.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2,})}
                                `}
                            />
                        )}

                        {bicycle.serialNumber && (
                            <InfoRow
                                label="Serial number"
                                value={bicycle.serialNumber}
                            />
                        )}
                    </View>
                </>
            )}

            {bicycle.notes && (
                <>
                    <View style={styles.divider} />

                    <View style={styles.details}>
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
        </Card>
    );
}

const styles = StyleSheet.create({
    card: {
        gap: spacing.lg,
    },

    illustration: {
        height: 130,
        backgroundColor: colors.surfaceElevated,
        borderRadius: radius.lg,
        alignItems: 'center',
        justifyContent: 'center',
    },

    divider: {
        height: 1,
        backgroundColor: colors.divider,
    },

    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },

    flex: {
        flex: 1,
    },

    button: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 48,
        paddingHorizontal: spacing.md,
        gap: spacing.xs,
        borderRadius: radius.md,
        backgroundColor: colors.primary,
    },

    pressed: {
        opacity: 0.7,
    },

    details: {
        gap: spacing.sm,
    },
});