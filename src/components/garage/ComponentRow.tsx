import {
    View,
    StyleSheet,
    Pressable,
} from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';

import type {
    IconName,
} from '@/components/ui/iconRegistry';

import {
    colors,
    spacing,
    radius,
} from '@/theme';

import {
    getComponentKm,
    formatDate,
    formatKm,
    type BikeComponent,
    type ComponentId,
} from '@/types/garage';

import { useLocalization } from '@/localization';

const componentIcons: Record<
    ComponentId,
    IconName
> = {
    'front-brakes': 'brake',
    'rear-brakes': 'brake',
    'front-wheel': 'wheel',
    'rear-wheel': 'wheel',
    motor: 'motor',
    battery: 'battery',
};

type ComponentRowProps = {
    component: BikeComponent;
    totalKm: number;
    onPress: () => void;
    compact?: boolean;
};

export function ComponentRow({
                                 component,
                                 totalKm,
                                 onPress,
                                 compact = false,
                             }: ComponentRowProps) {
    const { direction } = useLocalization();

    const componentKm = getComponentKm(
        component,
        totalKm,
    );

    const installedDate = formatDate(
        component.installedAt,
    );

    const distance = formatKm(componentKm);

    const isBattery =
        component.id === 'battery';

    return (
        <Pressable
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={
                `${component.name}, ` +
                `Installed: ${installedDate}, ` +
                (
                    componentKm === null
                        ? 'Installation mileage unknown'
                        : `Distance since installation: ${distance}`
                )
            }
            accessibilityHint="Opens component details"
            style={({ pressed }) => [
                styles.row,
                { direction },
                compact && styles.compact,
                pressed && styles.pressed,
            ]}
        >
            <View style={styles.iconContainer}>
                <AppIcon
                    name={
                        componentIcons[component.id]
                    }
                    size="xxl"
                    color={colors.primary}
                />
            </View>

            <View style={styles.details}>
                <AppText style={styles.name}>
                    {component.name}
                </AppText>

                <AppText
                    variant="caption"
                    color={colors.textSecondary}
                    style={styles.info}
                >
                    {isBattery
                        ? 'Installation date: '
                        : 'Installed: '}

                    {installedDate}
                </AppText>

                {componentKm !== null ? (
                    <AppText
                        variant="caption"
                        color={colors.textSecondary}
                        style={styles.info}
                    >
                        {isBattery
                            ? 'Distance since installation: '
                            : 'Since installation: '}

                        <AppText
                            variant="caption"
                            color={colors.primary}
                            style={styles.info}
                        >
                            {distance}
                        </AppText>
                    </AppText>
                ) : (
                    <AppText
                        variant="caption"
                        color={colors.textSecondary}
                        style={styles.info}
                    >
                        Installation km unknown
                    </AppText>
                )}
            </View>

            <View style={styles.chevron}>
                <AppIcon
                    name="chevronForward"
                    size="sm"
                    color={colors.textSecondary}
                />
            </View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'flex-start',

        minHeight: 84,

        gap: spacing.md,
        paddingVertical: spacing.md,
    },

    compact: {
        minHeight: 60,
        paddingVertical: 0,
    },

    iconContainer: {
        width: 60,
        height: 60,

        flexShrink: 0,

        backgroundColor: colors.primaryMuted,
        borderRadius: radius.md,

        alignItems: 'center',
        justifyContent: 'center',
    },

    details: {
        flex: 1,
        minWidth: 0,
        paddingTop: 3,
    },

    name: {
        fontSize: 14,
        fontWeight: '500',
        lineHeight: 16,
        marginBottom: spacing.xsPlus,
        includeFontPadding: false,
    },

    info: {
        fontSize: 12,
        lineHeight: 16,
        includeFontPadding: false,
    },

    chevron: {
        alignSelf: 'center',
    },

    pressed: {
        opacity: 0.7,
    },
});