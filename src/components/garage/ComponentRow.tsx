import { View, StyleSheet, Pressable } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';
import type { IconName } from '@/components/ui/iconRegistry';
import { colors, spacing, radius } from '@/theme';
import { getComponentKm, formatDate, formatKm, type BikeComponent, type ComponentId } from '@/types/garage';
import { useLocalization } from '@/localization';

const componentIcons: Record<ComponentId, IconName> = {
    'front-brakes': 'brake',
    'rear-brakes': 'brake',
    'front-wheel': 'wheel',
    'rear-wheel': 'wheel',
    motor: 'motor',
    battery: 'battery',
};

type ComponentRowProps = { component: BikeComponent; totalKm: number; onPress: () => void; compact?: boolean };

export function ComponentRow({ component, totalKm, onPress, compact = false }: ComponentRowProps) {
    const { t, direction, locale } = useLocalization();
    const componentKm = getComponentKm(component, totalKm);
    const installedDate = formatDate(component.installedAt, t, locale);
    const distance = formatKm(componentKm, t, locale);
    const isBattery = component.id === 'battery';
    const name = t(`components.${component.id}`);

    return (
        <Pressable
            testID={`garage-component-${component.id}`}
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={
                `${name}, ${t('garage.installed')}: ${installedDate}, ` +
                (componentKm === null
                    ? t('garage.unknownInstallationKm')
                    : `${t('garage.distanceSinceInstallation')}: ${distance}`)
            }
            accessibilityHint={t('ui.opens_component_details')}
            style={({ pressed }) => [styles.row, { direction }, compact && styles.compact, pressed && styles.pressed]}
        >
            <View style={styles.iconContainer}>
                <AppIcon name={componentIcons[component.id]} size="xxl" color={colors.primary} />
            </View>
            <View style={styles.details}>
                <AppText style={styles.name}>{name}</AppText>
                <AppText variant="caption" color={colors.textSecondary} style={styles.info}>
                    {t(isBattery ? 'garage.installationDate' : 'garage.installed')}: {installedDate}
                </AppText>
                {componentKm !== null ? (
                    <AppText variant="caption" color={colors.textSecondary} style={styles.info}>
                        {t(isBattery ? 'garage.distanceSinceInstallation' : 'garage.sinceInstallation')}:{' '}
                        <AppText variant="caption" color={colors.primary} style={styles.info}>
                            {distance}
                        </AppText>
                    </AppText>
                ) : (
                    <AppText variant="caption" color={colors.textSecondary} style={styles.info}>
                        {t('garage.unknownInstallationKm')}
                    </AppText>
                )}
            </View>
            <View style={styles.chevron}>
                <AppIcon name="chevronForward" size="sm" color={colors.textSecondary} />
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
    compact: { minHeight: 60, paddingVertical: 0 },
    iconContainer: {
        width: 60,
        height: 60,
        flexShrink: 0,
        backgroundColor: colors.primaryMuted,
        borderRadius: radius.md,
        alignItems: 'center',
        justifyContent: 'center',
    },
    details: { flex: 1, minWidth: 0, paddingTop: 3 },
    name: { fontSize: 14, fontWeight: '500', lineHeight: 16, marginBottom: spacing.xsPlus, includeFontPadding: false },
    info: { fontSize: 12, lineHeight: 16, includeFontPadding: false },
    chevron: { alignSelf: 'center' },
    pressed: { opacity: 0.7 },
});
