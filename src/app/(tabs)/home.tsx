import { useGarage } from '@/context/GarageContext';
import { View, StyleSheet, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useSettings } from '@/context/SettingsContext';
import {
    Bell,
    Plus,
    Wallet,
    Wrench,
    Receipt,
    ChevronRight
} from 'lucide-react-native';

import {
    getMaintenanceReminders,
} from '@/types/maintenance';

import {
    MaintenanceReminderCard,
} from '@/components/maintenance/MaintenanceReminderCard';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { useExpenses } from '@/context/ExpenseContext';
import { useCurrency } from '@/hooks/useCurrency';

import {
    filterExpensesByPeriod,
    getExpenseTotal,
    formatMoney,
} from '@/types/expense';

import { colors, spacing, radius } from '@/theme';

export default function HomeScreen() {
    const router = useRouter();

    const { garage } = useGarage();
    const { bicycle } = garage;

    const { settings } = useSettings();

    const maintenance = getMaintenanceReminders(
        garage,
        settings.maintenance,
    );

    const { expenses } = useExpenses();

    const monthlyExpenses = getExpenseTotal(
        filterExpensesByPeriod(
            expenses,
            'month',
        ),
    );

    const upcomingMaintenance = maintenance.filter(
        (item) =>
            item.status === 'due-soon' ||
            item.status === 'due',
    );
    const placeholder = (action: string) => {
        Alert.alert(action, 'This feature will be implemented soon.');
    };

    const currency = useCurrency();

    return (
        <Screen>
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <AppText variant="h1">Bike Maintenance Log</AppText>
                </View>

                <Pressable
                    style={styles.iconButton}
                    onPress={() => placeholder('Notifications')}
                    accessibilityLabel="Notifications"
                    accessibilityRole="button"
                >
                    <Bell size={24} color={colors.text} />
                </Pressable>
            </View>

            {/* Bicycle overview */}
            <Card style={styles.bicycleCard}>
                <Pressable
                    style={styles.bicycleDetails}
                    onPress={() => router.push('/garage')}
                    accessibilityRole="button"
                >
                    <View style={styles.flex}>
                        <AppText variant="h2">
                            {bicycle.name}
                        </AppText>

                        {(bicycle.brand.trim() || bicycle.model.trim()) !== '' && (
                            <AppText color={colors.textSecondary}>
                                {[bicycle.brand, bicycle.model]
                                    .filter((value) => value.trim() !== '')
                                    .join(' · ')}
                            </AppText>
                        )}
                    </View>

                    <ChevronRight
                        size={20}
                        color={colors.textSecondary}
                    />
                </Pressable>

                <View style={styles.divider} />

                <View style={styles.mileageRow}>
                    <View style={styles.flex}>
                        <AppText
                            variant="caption"
                            color={colors.textSecondary}
                        >
                            Total km
                        </AppText>

                        <AppText
                            variant="display"
                            color={colors.primary}
                        >
                            {bicycle.totalMileageKm.toLocaleString('en-US')}
                            <AppText color={colors.primary}> km</AppText>
                        </AppText>
                    </View>

                    <Pressable
                        style={styles.mileageButton}
                        onPress={() => router.push('/garage/add-km')}
                        accessibilityRole="button"
                    >
                        <Plus size={18} color={colors.primary} />

                        <AppText variant="label" color={colors.primary}>
                            Add km
                        </AppText>
                    </Pressable>
                </View>
            </Card>

            {/* Summary cards */}
            <View style={styles.summaryRow}>
                <Card style={styles.summaryCard}>
                    <Wallet size={24} color={colors.primary} />

                    <AppText
                        variant="caption"
                        color={colors.textSecondary}
                    >
                        This month
                    </AppText>

                    <AppText variant="metric">
                        {formatMoney(monthlyExpenses, currency.code)}
                    </AppText>

                    <AppText
                        variant="caption"
                        color={colors.textSecondary}
                    >
                        Expenses
                    </AppText>
                </Card>

                <Card style={styles.summaryCard}>
                    <Wrench size={24} color={colors.warning} />

                    <AppText
                        variant="caption"
                        color={colors.textSecondary}
                    >
                        Maintenance
                    </AppText>

                    <AppText variant="metric">
                        {upcomingMaintenance.length}
                    </AppText>

                    <AppText
                        variant="caption"
                        color={colors.warning}
                    >
                        Needs attention
                    </AppText>
                </Card>
            </View>

            {/* Maintenance reminders */}
            <View style={styles.section}>
                <AppText variant="h3">
                    Maintenance reminders
                </AppText>

                {maintenance.map((reminder) => (
                    <MaintenanceReminderCard
                        key={reminder.componentId}
                        reminder={reminder}
                        onPress={() =>
                            router.push({
                                pathname: '/maintenance/[id]',
                                params: {
                                    id: reminder.componentId,
                                },
                            })
                        }
                    />
                ))}
            </View>

            {/* Quick actions */}
            <View style={styles.section}>
                <AppText variant="h3">Quick actions</AppText>

                <View style={styles.actionsRow}>
                    {[
                        { label: 'Expense', icon: Receipt },
                        { label: 'Repair', icon: Wrench },
                    ].map(({ label, icon: Icon }) => (
                        <Pressable
                            key={label}
                            style={({ pressed }) => [
                                styles.actionButton,
                                pressed && styles.pressed,
                            ]}
                            onPress={() => {
                                switch (label) {
                                    case 'Expense':
                                        router.push('/expenses/add');
                                        break;

                                    case 'Repair':
                                        router.push('/garage/service-form');
                                        break;

                                    default:
                                        placeholder(`Add ${label}`);
                                        break;
                                }
                            }}
                            accessibilityRole="button"
                        >
                            <Icon size={25} color={colors.primary} />

                            <AppText variant="caption">
                                {label}
                            </AppText>
                        </Pressable>
                    ))}
                </View>
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    flex: {
        flex: 1,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    iconButton: {
        width: 36,
        height: 48,
        alignItems: 'flex-start',
        justifyContent: 'center',
    },

    bicycleCard: {
        backgroundColor: colors.surfaceHighlight,
        gap: spacing.md,
    },

    bicycleIllustration: {
        height: 130,
        alignItems: 'center',
        justifyContent: 'center',
    },

    bicycleDetails: {
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 48,
    },

    divider: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: colors.border,
    },

    mileageRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },

    mileageButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 48,
        gap: spacing.xs,
        paddingHorizontal: spacing.md,
        backgroundColor: colors.primaryMuted,
        borderRadius: radius.md,
    },

    summaryRow: {
        flexDirection: 'row',
        gap: spacing.md,
    },

    summaryCard: {
        flex: 1,
        minWidth: 0,
        gap: spacing.xs,
        padding: spacing.md,
    },

    section: {
        gap: spacing.md,
    },

    actionsRow: {
        flexDirection: 'row',
        gap: spacing.md,
    },

    actionButton: {
        flex: 1,
        minHeight: 84,
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.divider,
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sm,
        padding: spacing.md,
    },

    pressed: {
        opacity: 0.7,
    },
});
