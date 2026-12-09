import {
    View,
    StyleSheet,
    Pressable,
    Alert,
} from 'react-native';

import {
    useRouter,
    useLocalSearchParams,
} from 'expo-router';

import {
    Bike,
    Cog,
    BatteryCharging,
    Wrench,
    Settings,
    Lock,
    Ellipsis,
    CalendarDays,
    Receipt,
    ArrowLeft,
    Pencil,
    Trash2,
} from 'lucide-react-native';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppButton } from '@/components/ui/AppButton';
import { InfoRow } from '@/components/ui/InfoRow';

import { useExpenses } from '@/context/ExpenseContext';

import {
    type ExpenseCategory,
    formatMoney,
    getExpenseCategoryLabel,
    getPaymentMethodLabel,
} from '@/types/expense';

import { formatDate } from '@/types/garage';

import {
    colors,
    spacing,
    radius,
} from '@/theme';

const sourceLabels = {
    manual: 'Manual expense',
    service: 'Service record',
    replacement: 'Component replacement',
    'part-purchase': 'Spare part purchase',
};

const categoryIcons = {
    bicycle: Bike,
    parts: Cog,
    battery: BatteryCharging,
    repair: Wrench,
    maintenance: Settings,
    accessories: Lock,
    other: Ellipsis,
} satisfies Record<ExpenseCategory, typeof Bike>;

export default function ExpenseDetailsScreen() {
    const router = useRouter();

    const { id } = useLocalSearchParams<{
        id: string;
    }>();

    const {
        expenses,
        deleteExpense,
    } = useExpenses();

    const expense = expenses.find(
        (item) => item.id === id,
    );

    if (!expense) {
        return (
            <Screen>
                <Card style={styles.emptyState}>
                    <Receipt
                        size={44}
                        color={colors.textMuted}
                    />

                    <AppText variant="h2">
                        Expense not found
                    </AppText>

                    <AppText color={colors.textSecondary}>
                        This expense is no longer available.
                    </AppText>
                </Card>

                <AppButton
                    title="Go back"
                    icon={ArrowLeft}
                    onPress={() => router.back()}
                />
            </Screen>
        );
    }

    const CategoryIcon = categoryIcons[expense.category];

    const canModify = expense.source.type === 'manual';

    const handleDelete = () => {
        if (!canModify) {
            return;
        }

        Alert.alert(
            'Delete expense?',
            `You are about to permanently delete the following expense:\n\n${expense.description}\nAmount: ${formatMoney(expense.amountMinor,expense.currency)}\nDate: ${formatDate(expense.date)}\n\nThis action cannot be undone.`,
            [
                {
                    text: 'Cancel',
                    style: 'cancel',
                },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => {
                        const deleted = deleteExpense(
                            expense.id,
                        );

                        if (!deleted) {
                            Alert.alert(
                                'Unable to delete expense',
                                'This expense could not be deleted.',
                            );

                            return;
                        }

                        router.back();
                    },
                },
            ],
            {
                cancelable: true,
            },
        );
    };

    return (
        <Screen>
            <View style={styles.header}>
                <Pressable
                    style={styles.backButton}
                    onPress={() => router.back()}
                    accessibilityRole="button"
                    accessibilityLabel="Go back"
                    hitSlop={6}
                >
                    <ArrowLeft
                        size={24}
                        color={colors.text}
                    />
                </Pressable>

                <AppText
                    variant="h1"
                    style={styles.flex}
                >
                    Expense details
                </AppText>

                {canModify && (
                    <Pressable
                        style={({ pressed }) => [
                            styles.editButton,
                            pressed && styles.actionPressed,
                        ]}
                        onPress={() =>
                            router.push({
                                pathname: '/expenses/add',
                                params: {
                                    id: expense.id,
                                },
                            })
                        }
                        accessibilityRole="button"
                        accessibilityLabel="Edit expense"
                    >
                        <Pencil
                            size={20}
                            color={colors.primary}
                        />
                    </Pressable>
                )}
            </View>

            <Card style={styles.hero}>
                <View style={styles.heroOverview}>
                    <View style={styles.heroIcon}>
                        <CategoryIcon
                            size={24}
                            color={colors.primary}
                        />
                    </View>

                    <View style={styles.heroDetails}>
                        <AppText variant="h2">
                            {expense.description}
                        </AppText>

                        <AppText
                            variant="caption"
                            color={colors.textSecondary}
                        >
                            {getExpenseCategoryLabel(
                                expense.category,
                            )}
                        </AppText>
                    </View>

                    <AppText
                        variant="h2"
                        color={colors.primary}
                        style={styles.heroAmount}
                    >
                        {formatMoney(expense.amountMinor, expense.currency)}
                    </AppText>
                </View>

                <View style={styles.heroDivider} />

                <View style={styles.heroDate}>
                    <View style={styles.heroDateLabel}>
                        <CalendarDays
                            size={16}
                            color={colors.textSecondary}
                        />

                        <AppText
                            variant="caption"
                            color={colors.textSecondary}
                        >
                            Expense date
                        </AppText>
                    </View>

                    <AppText variant="label">
                        {formatDate(expense.date)}
                    </AppText>
                </View>
            </Card>

            <View style={styles.section}>
                <AppText variant="h3">
                    Expense information
                </AppText>

                <Card style={styles.details}>
                    <InfoRow
                        label="Supplier"
                        value={
                            expense.supplier ||
                            'Not specified'
                        }
                    />

                    <View style={styles.divider} />

                    <InfoRow
                        label="Payment method"
                        value={getPaymentMethodLabel(
                            expense.paymentMethod,
                        )}
                    />

                    <View style={styles.divider} />

                    <InfoRow
                        label="Source"
                        value={sourceLabels[expense.source.type]}
                    />
                </Card>
            </View>

            <View style={styles.section}>
                <AppText variant="h3">
                    Receipt / Invoice
                </AppText>

                <Card style={styles.emptyState}>
                    <Receipt
                        size={36}
                        color={colors.textMuted}
                    />

                    <AppText color={colors.textSecondary}>
                        No receipt attached
                    </AppText>

                    <AppText
                        variant="caption"
                        color={colors.textMuted}
                    >
                        Receipt attachments coming soon
                    </AppText>
                </Card>
            </View>

            <View style={styles.section}>
                <AppText variant="h3">
                    Notes
                </AppText>

                <Card>
                    <AppText
                        color={
                            expense.notes
                                ? colors.text
                                : colors.textMuted
                        }
                    >
                        {expense.notes || 'No notes recorded.'}
                    </AppText>
                </Card>
            </View>

            {canModify && (
                <Pressable
                    style={({ pressed }) => [
                        styles.deleteButton,
                        pressed && styles.actionPressed,
                    ]}
                    onPress={handleDelete}
                    accessibilityRole="button"
                    accessibilityLabel="Delete expense"
                >
                    <AppText
                        variant="label"
                        color={colors.danger}
                    >
                        Delete expense
                    </AppText>
                </Pressable>
            )}
        </Screen>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },

    backButton: {
        width: 36,
        height: 48,
        alignItems: 'flex-start',
        justifyContent: 'center',
    },

    flex: {
        flex: 1,
    },

    editButton: {
        width: 48,
        height: 48,
        borderRadius: radius.md,
        backgroundColor: colors.surfaceElevated,
        alignItems: 'center',
        justifyContent: 'center',
    },

    hero: {
        gap: spacing.md,
    },

    heroOverview: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },

    heroIcon: {
        width: 48,
        height: 48,
        borderRadius: radius.md,
        backgroundColor: colors.primaryMuted,
        alignItems: 'center',
        justifyContent: 'center',
    },

    heroDetails: {
        flex: 1,
        gap: spacing.xs,
    },

    heroAmount: {
        fontVariant: ['tabular-nums'],
        flexShrink: 0,
    },

    heroDivider: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: colors.divider,
    },

    heroDate: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.sm,
    },

    heroDateLabel: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },

    section: {
        gap: spacing.md,
    },

    details: {
        gap: spacing.md,
    },

    divider: {
        height: 1,
        backgroundColor: colors.divider,
    },

    emptyState: {
        alignItems: 'center',
        gap: spacing.sm,
        paddingVertical: spacing.xl,
    },

    deleteButton: {
        minHeight: 48,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sm,
        backgroundColor: colors.surface,
        borderRadius: radius.md,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
    },

    actionPressed: {
        opacity: 0.7,
    },
});