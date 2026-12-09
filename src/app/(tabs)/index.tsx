import { useGarage } from '@/context/GarageContext';
import { View, StyleSheet, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import {
    Bike,
    Bell,
    Plus,
    Wallet,
    Wrench,
    Receipt,
    PackagePlus,
    ChevronRight,
    Link, Disc3,
} from 'lucide-react-native';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useExpenses } from '@/context/ExpenseContext';

import {
    filterExpensesByPeriod,
    getExpenseTotal,
    formatMoney,
} from '@/types/expense';

import { colors, spacing, radius } from '@/theme';
import { mockDashboard } from '@/mocks/dashboard';

export default function HomeScreen() {
    const router = useRouter();

    const { garage } = useGarage();
    const { bicycle } = garage;

    const { maintenance } = mockDashboard;

    const { expenses } = useExpenses();

    const monthlyExpenses = getExpenseTotal(
        filterExpensesByPeriod(
            expenses,
            'month',
        ),
    );

    const upcomingMaintenance = maintenance.filter(
        (item) => item.status !== 'good',
    );

    const placeholder = (action: string) => {
        Alert.alert(action, 'This feature will be implemented soon.');
    };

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
                        {formatMoney(monthlyExpenses)}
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
                        {upcomingMaintenance.length} due
                    </AppText>

                    <AppText
                        variant="caption"
                        color={colors.warning}
                    >
                        Needs attention
                    </AppText>
                </Card>
            </View>

            {/* Upcoming maintenance */}
            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <AppText variant="h3">
                        Upcoming maintenance
                    </AppText>

                    <Pressable
                        onPress={() => router.push('/garage')}
                        style={styles.sectionLink}
                        accessibilityRole="button"
                    >
                        <AppText variant="label" color={colors.primary}>
                            View all
                        </AppText>
                    </Pressable>
                </View>

                <Card style={styles.maintenanceCard}>
                    {upcomingMaintenance.map((item, index) => {
                        const overdue = item.status === 'overdue';

                        const statusColor = overdue
                            ? colors.danger
                            : colors.warning;

                        const Icon = overdue ? Disc3 : Link;

                        return (
                            <View key={item.id}>
                                {index > 0 && (
                                    <View style={styles.maintenanceDivider} />
                                )}

                                <View style={styles.maintenanceRow}>
                                    <View
                                        style={[
                                            styles.maintenanceIcon,
                                            {
                                                backgroundColor: overdue
                                                    ? colors.dangerMuted
                                                    : colors.warningMuted,
                                            },
                                        ]}
                                    >
                                        <Icon size={22} color={statusColor} />
                                    </View>

                                    <View style={styles.maintenanceDetails}>
                                        <AppText variant="h3">
                                            {item.name}
                                        </AppText>

                                        <AppText
                                            variant="caption"
                                            color={statusColor}
                                        >
                                            {item.description}
                                        </AppText>

                                        <ProgressBar
                                            progress={item.progress}
                                            color={statusColor}
                                        />
                                    </View>
                                </View>
                            </View>
                        );
                    })}
                </Card>
            </View>

            {/* Quick actions */}
            <View style={styles.section}>
                <AppText variant="h3">Quick actions</AppText>

                <View style={styles.actionsRow}>
                    {[
                        { label: 'Expense', icon: Receipt },
                        { label: 'Repair', icon: Wrench },
                        { label: 'Part', icon: PackagePlus },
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
        width: 48,
        height: 48,
        alignItems: 'center',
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

    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.sm,
    },

    sectionLink: {
        minHeight: 48,
        justifyContent: 'center',
    },

    maintenanceCard: {
        padding: spacing.md,
    },

    maintenanceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },

    maintenanceIcon: {
        width: 44,
        height: 44,
        borderRadius: radius.md,
        alignItems: 'center',
        justifyContent: 'center',
    },

    maintenanceDetails: {
        flex: 1,
        gap: spacing.xs,
    },

    maintenanceDivider: {
        height: 1,
        backgroundColor: colors.divider,
        marginVertical: spacing.md,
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
