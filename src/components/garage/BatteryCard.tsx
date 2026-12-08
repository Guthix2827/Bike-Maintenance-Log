import { View, StyleSheet, Pressable } from 'react-native';

import {
    BatteryCharging,
    ChevronRight,
} from 'lucide-react-native';

import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { colors, spacing, radius } from '@/theme';

import {
    getComponentKm,
    type BikeComponent,
} from '@/types/garage';

type BatteryCardProps = {
    battery: BikeComponent;
    totalKm: number;
    onPress: () => void;
};

export function BatteryCard({
                                battery,
                                totalKm,
                                onPress,
                            }: BatteryCardProps) {
    const batteryKm = getComponentKm(battery, totalKm);

    const installedDate = battery.installedAt
        ? new Date(
            `${battery.installedAt}T00:00:00`,
        ).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        })
        : 'Unknown';

    return (
        <Card style={styles.card}>
            <Pressable
                style={styles.header}
                onPress={onPress}
                accessibilityRole="button"
            >
                <View style={styles.icon}>
                    <BatteryCharging
                        size={28}
                        color={colors.primary}
                    />
                </View>

                <View style={styles.flex}>
                    <AppText
                        variant="caption"
                        color={colors.textSecondary}
                    >
                        Battery voltage
                    </AppText>

                    <AppText variant="display">
                        {battery.voltage !== undefined &&
                            battery.capacityAh !== undefined && (
                                <View style={styles.row}>
                                    <AppText
                                        variant="caption"
                                        color={colors.textSecondary}
                                    >
                                        Nominal energy
                                    </AppText>

                                    <AppText variant="label">
                                        {(battery.voltage * battery.capacityAh)
                                            .toLocaleString('en-US', {
                                                maximumFractionDigits: 2,
                                            })} Wh
                                    </AppText>
                                </View>
                            )}
                    </AppText>
                </View>

                <ChevronRight
                    size={20}
                    color={colors.textMuted}
                />
            </Pressable>

            <View style={styles.divider} />

            <View style={styles.row}>
                <AppText
                    variant="caption"
                    color={colors.textSecondary}
                >
                    Installation date
                </AppText>

                <AppText variant="label">
                    {installedDate}
                </AppText>
            </View>

            <View style={styles.row}>
                <AppText
                    variant="caption"
                    color={colors.textSecondary}
                >
                    Distance since installation
                </AppText>

                <AppText variant="label">
                    {batteryKm !== null
                        ? `${batteryKm.toLocaleString('en-US')} km`
                        : 'Unknown'}
                </AppText>
            </View>

            {battery.capacityAh !== undefined && (
                <View style={styles.row}>
                    <AppText
                        variant="caption"
                        color={colors.textSecondary}
                    >
                        Capacity
                    </AppText>

                    <AppText variant="label">
                        {battery.capacityAh} Ah
                    </AppText>
                </View>
            )}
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

    flex: {
        flex: 1,
    },

    icon: {
        width: 52,
        height: 52,
        backgroundColor: colors.primaryMuted,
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
        justifyContent: 'space-between',
        gap: spacing.sm,
    },
});