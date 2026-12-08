import {
    View,
    StyleSheet,
    Pressable,
} from 'react-native';

import { useRouter } from 'expo-router';

import {Plus, Receipt} from 'lucide-react-native';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppButton } from '@/components/ui/AppButton';

import { ExpenseRow } from '@/components/expenses/ExpenseRow';

import { useExpenses } from '@/context/ExpenseContext';

import {
    filterExpensesByYear,
    getExpenseTotal,
    groupExpensesByMonth
} from '@/types/expense';

import {
    colors,
    spacing,
    radius,
} from '@/theme';
import {ExpenseSummaryCard} from "@/components/expenses/ExpenseSummaryCard";
import {useState, Fragment} from "react";

export default function ExpensesScreen() {
    const router = useRouter();

    const { expenses } = useExpenses();

    const [selectedYear, setSelectedYear] = useState(
        () => new Date().getFullYear(),
    );

    const yearlyExpenses = filterExpensesByYear(
        expenses,
        selectedYear,
    );

    const yearlyTotal = getExpenseTotal(yearlyExpenses);

    const transactions = yearlyExpenses;

    const monthlyGroups = groupExpensesByMonth(
        transactions,
    );

    const openAddExpense = () => {
        router.push('/expenses/add');
    };

    return (
        <Screen>
            <View style={styles.header}>
                <View style={styles.flex}>
                    <AppText variant="h1">
                        Expenses
                    </AppText>

                    <AppText
                        color={colors.textSecondary}
                    >
                        Track your bicycle expenses
                    </AppText>
                </View>

                <Pressable
                    style={styles.addButton}
                    onPress={openAddExpense}
                    accessibilityRole="button"
                    accessibilityLabel="Add expense"
                >
                    <Plus
                        size={24}
                        color={colors.onPrimary}
                    />
                </Pressable>
            </View>

            <ExpenseSummaryCard
                year={selectedYear}
                totalAmountMinor={yearlyTotal}
                transactionCount={yearlyExpenses.length}
                onYearChange={setSelectedYear}
            />

            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <AppText variant="h3">
                        Transactions
                    </AppText>

                    <AppText
                        variant="caption"
                        color={colors.textSecondary}
                    >
                        {transactions.length} recorded
                    </AppText>
                </View>

                {transactions.length === 0 ? (
                    <Card style={styles.emptyState}>
                        <Receipt
                            size={44}
                            color={colors.textMuted}
                            strokeWidth={1.5}
                        />

                        <AppText variant="h3">
                            No expenses yet
                        </AppText>

                        <AppText
                            color={colors.textSecondary}
                            style={styles.emptyDescription}
                        >
                            Record your first expense to
                            start tracking your bicycle costs.
                        </AppText>
                    </Card>
                ) : (
                    <View style={styles.transactionList}>
                        {monthlyGroups.map((group) => (
                            <View
                                key={group.key}
                                style={styles.monthGroup}
                            >
                                <View style={styles.monthHeader}>
                                    <AppText
                                        variant="label"
                                        color={colors.textSecondary}
                                    >
                                        {group.label}
                                    </AppText>
                                </View>

                                <View style={styles.monthDivider} />

                                {group.expenses.map((expense, index) => (
                                    <Fragment key={expense.id}>
                                        <ExpenseRow expense={expense} />

                                        {index < group.expenses.length - 1 && (
                                            <View
                                                style={styles.transactionDivider}
                                            />
                                        )}
                                    </Fragment>
                                ))}
                            </View>
                        ))}
                    </View>                )}
            </View>

            <AppButton
                title="Add expense"
                icon={Plus}
                onPress={openAddExpense}
            />
        </Screen>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },

    flex: {
        flex: 1,
    },

    addButton: {
        width: 48,
        height: 48,

        borderRadius: radius.md,
        backgroundColor: colors.primary,

        alignItems: 'center',
        justifyContent: 'center',
    },

    summaryCard: {
        gap: spacing.sm,
    },

    summaryHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    divider: {
        height: 1,
        backgroundColor: colors.divider,
        marginVertical: spacing.sm,
    },

    section: {
        gap: spacing.md,
    },

    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    emptyState: {
        alignItems: 'center',
        gap: spacing.md,
        paddingVertical: spacing.xxl,
    },

    emptyDescription: {
        textAlign: 'center',
    },

    transactionList: {
        gap: spacing.lg,
    },

    monthGroup: {
        gap: 0,
    },

    monthHeader: {
        paddingHorizontal: spacing.xs,
        paddingBottom: spacing.sm,
    },

    monthDivider: {
        height: 1,
        backgroundColor: colors.border,
    },

    transactionDivider: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: colors.divider,
        marginLeft: 50,
    },


});