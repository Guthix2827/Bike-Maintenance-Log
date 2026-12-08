import { View, StyleSheet, Pressable } from 'react-native';

import {
    Disc3,
    CircleDot,
    Cog,
    BatteryCharging,
    ChevronRight,
    type LucideIcon,
} from 'lucide-react-native';

import { AppText } from '@/components/ui/AppText';
import { colors, spacing, radius } from '@/theme';

import {
    getComponentKm,
    type BikeComponent,
    type ComponentId,
} from '@/types/garage';

const componentIcons: Record<ComponentId, LucideIcon> = {
    'front-brakes': Disc3,
    'rear-brakes': Disc3,
    'front-wheel': CircleDot,
    'rear-wheel': CircleDot,
    motor: Cog,
    battery: BatteryCharging,
};

type ComponentRowProps = {
    component: BikeComponent;
    totalKm: number;
    onPress: () => void;
};

export function ComponentRow({
                                 component,
                                 totalKm,
                                 onPress,
                             }: ComponentRowProps) {
    const Icon = componentIcons[component.id];

    const componentKm = getComponentKm(component, totalKm);

    const installedDate = component.installedAt
        ? new Date(
            `${component.installedAt}T00:00:00`,
        ).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        })
        : 'Unknown';

    return (
        <Pressable
            style={({ pressed }) => [
                styles.row,
                pressed && styles.pressed,
            ]}
            onPress={onPress}
            accessibilityRole="button"
        >
            <View style={styles.icon}>
                <Icon
                    size={24}
                    color={colors.textSecondary}
                    strokeWidth={1.7}
                />
            </View>

            <View style={styles.details}>
                <AppText variant="h3">
                    {component.name}
                </AppText>

                <AppText
                    variant="caption"
                    color={colors.textSecondary}
                >
                    Installed: {installedDate}
                </AppText>

                <AppText
                    variant="caption"
                    color={colors.textSecondary}
                >
                    {componentKm !== null
                        ? `${componentKm.toLocaleString('en-US')} km since installation`
                        : 'Installation km unknown'}
                </AppText>
            </View>

            <ChevronRight
                size={18}
                color={colors.textMuted}
            />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        minHeight: 72,
        paddingVertical: spacing.sm,
    },

    icon: {
        width: 44,
        height: 44,
        backgroundColor: colors.surfaceElevated,
        borderRadius: radius.md,
        alignItems: 'center',
        justifyContent: 'center',
    },

    details: {
        flex: 1,
        gap: spacing.xs,
    },

    pressed: {
        opacity: 0.7,
    },
});