import { Fragment } from 'react';

import {
    View,
    StyleSheet,
    Pressable,
} from 'react-native';

import { useRouter } from 'expo-router';

import { useGarage } from '@/context/GarageContext';
import { useSettings } from '@/context/SettingsContext';

import {
    getMaintenanceReminders,
} from '@/types/maintenance';

import {
    MaintenanceReminderRow,
} from '@/components/maintenance/MaintenanceReminderRow';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppButton } from '@/components/ui/AppButton';
import { Divider } from '@/components/ui/Divider';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { QuickActionCard } from '@/components/ui/QuickActionCard';

import {
    colors,
    spacing,
} from '@/theme';

import { useLocalization } from '@/localization';

export default function HomeScreen() {
    const router = useRouter();

    const { garage } = useGarage();
    const { bicycle } = garage;

    const { settings } = useSettings();

    const { locale, direction } = useLocalization();

    const maintenance = getMaintenanceReminders(
        garage,
        settings.maintenance,
    );

    const upcomingMaintenance = maintenance.filter(
        (item) =>
            item.status === 'due-soon' ||
            item.status === 'due',
    );

    const sortedMaintenance = [...maintenance].sort(
        (a, b) =>
            (b.progress ?? -1) -
            (a.progress ?? -1),
    );

    const attentionCount =
        upcomingMaintenance.length;

    const hasDueMaintenance = maintenance.some(
        (item) => item.status === 'due',
    );

    const attentionColor = hasDueMaintenance
        ? colors.danger
        : colors.warningText;

    const formattedMileage =
        bicycle.totalMileageKm.toLocaleString(
            locale === 'he' ? 'he-IL' : 'en-US',
        );

    return (
        <Screen>
            <ScreenHeader
                title="Bike Maintenance Log"
            />

            {/* Bicycle overview */}

            <Card style={styles.bicycleCard}>
                <Pressable
                    onPress={() =>
                        router.push('/garage')
                    }
                    accessibilityRole="button"
                    accessibilityLabel={
                        `View ${bicycle.name}`
                    }
                    style={({ pressed }) => [
                        styles.bicycleHeader,
                        { direction },
                        pressed && styles.pressed,
                    ]}
                >
                    <AppText
                        style={styles.bicycleName}
                    >
                        {bicycle.name}
                    </AppText>

                    <AppIcon
                        name="chevronForward"
                        size="md"
                        color={colors.textSecondary}
                    />
                </Pressable>

                <Divider />

                <View
                    accessible
                    accessibilityLabel={
                        `Total mileage: ${formattedMileage} kilometers`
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
                            {formattedMileage}
                        </AppText>

                        <AppText
                            variant="caption"
                            color={colors.textSecondary}
                        >
                            km
                        </AppText>
                    </View>
                </View>

                <AppButton
                    title="Add km"
                    icon="plus"
                    onPress={() =>
                        router.push('/garage/add-km')
                    }
                />
            </Card>

            {/* Quick actions */}

            <View
                style={[
                    styles.quickActions,
                    { direction },
                ]}
            >
                <QuickActionCard
                    title="Add expense"
                    icon="receipt"
                    onPress={() =>
                        router.push('/expenses/add')
                    }
                />

                <QuickActionCard
                    title="Log service"
                    icon="maintenance"
                    onPress={() =>
                        router.push('/garage/service-form')
                    }
                />
            </View>

            {/* Maintenance overview */}

            <View style={styles.maintenanceSection}>
                <View
                    style={[
                        styles.maintenanceHeader,
                        { direction },
                    ]}
                >
                    <AppText
                        variant="h3"
                        accessibilityRole="header"
                        style={styles.sectionTitle}
                    >
                        Maintenance
                    </AppText>

                    {attentionCount > 0 && (
                        <View
                            accessible
                            accessibilityLiveRegion="polite"
                            accessibilityLabel={
                                `${attentionCount} components need maintenance attention`
                            }
                            style={styles.attention}
                        >
                            <AppIcon
                                name="error"
                                size="sm"
                                color={attentionColor}
                            />

                            <AppText
                                variant="caption"
                                color={attentionColor}
                                style={
                                    styles.attentionText
                                }
                            >
                                {attentionCount} needs attention
                            </AppText>
                        </View>
                    )}
                </View>

                <Card
                    style={styles.maintenanceCard}
                >
                    {sortedMaintenance.map(
                        (reminder, index) => (
                            <Fragment
                                key={
                                    reminder.componentId
                                }
                            >
                                {index > 0 && (
                                    <Divider />
                                )}

                                <MaintenanceReminderRow
                                    reminder={reminder}
                                    onPress={() =>
                                        router.push({
                                            pathname:
                                                '/maintenance/[id]',
                                            params: {
                                                id:
                                                reminder.componentId,
                                            },
                                        })
                                    }
                                />
                            </Fragment>
                        ),
                    )}
                </Card>
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    bicycleCard: {
        gap: spacing.md,
    },

    bicycleHeader: {
        flexDirection: 'row',
        alignItems: 'center',

        minHeight: 48,

        gap: spacing.sm,
    },

    bicycleName: {
        flex: 1,
        fontSize: 16,
        fontWeight: '500',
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

    quickActions: {
        flexDirection: 'row',
        gap: spacing.md,
    },

    maintenanceSection: {
        gap: spacing.md,
        marginTop: spacing.xs,
    },

    maintenanceHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },

    sectionTitle: {
        flex: 1,
        minWidth: 0,
    },

    attention: {
        flexDirection: 'row',
        alignItems: 'center',

        flexShrink: 1,
        maxWidth: '50%',

        gap: spacing.xs,
    },

    attentionText: {
        flexShrink: 1,
        fontSize: 11,
    },

    maintenanceCard: {
        paddingVertical: 0,
    },

    pressed: {
        opacity: 0.7,
    },
});