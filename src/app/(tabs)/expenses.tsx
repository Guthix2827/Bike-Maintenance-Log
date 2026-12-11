import { useState, Fragment } from 'react';

import {
    View,
    StyleSheet,
} from 'react-native';

import { useRouter } from 'expo-router';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';
import { Divider } from '@/components/ui/Divider';
import { SectionHeader } from '@/components/ui/SectionHeader';

import {
    ExpenseRow,
} from '@/components/expenses/ExpenseRow';

import {
    ExpenseSummaryCard,
} from '@/components/expenses/ExpenseSummaryCard';

import { useExpenses } from '@/context/ExpenseContext';

import {
    filterExpensesByYear,
    getExpenseTotal,
    groupExpensesByMonth,
} from '@/types/expense';

import {
    typography,
    colors,
    spacing,
} from '@/theme';

export default function ExpensesScreen() {
    const router = useRouter();

    const { expenses } = useExpenses();

    const [selectedYear, setSelectedYear] =
        useState(
            () => new Date().getFullYear(),
        );

    const yearlyExpenses = filterExpensesByYear(
        expenses,
        selectedYear,
    );

    const yearlyTotal = getExpenseTotal(
        yearlyExpenses,
    );

    const monthlyGroups = groupExpensesByMonth(
        yearlyExpenses,
    );

    const openAddExpense = () => {
        router.push('/expenses/add');
    };

    return (
        <Screen>
            <ExpenseSummaryCard
                year={selectedYear}
                totalAmountMinor={yearlyTotal}
                onYearChange={setSelectedYear}
                onAddExpense={openAddExpense}
            />

            <View style={styles.section}>
                <SectionHeader title="Transactions" />

                {yearlyExpenses.length === 0 ? (
                    <Card style={styles.emptyState}>
                        <AppIcon
                            name="receipt"
                            size={44}
                            color={colors.textMuted}
                        />

                        <AppText
                            variant="h3"
                            accessibilityRole="header"
                        >
                            No expenses recorded
                        </AppText>

                        <AppText
                            color={colors.textSecondary}
                            style={styles.emptyDescription}
                        >
                            No expenses have been recorded
                            for {selectedYear}.
                        </AppText>
                    </Card>
                ) : (
                    <View style={styles.transactionList}>
                        {monthlyGroups.map((group) => (
                            <View
                                key={group.key}
                                style={styles.monthGroup}
                            >
                                <AppText
                                    accessibilityRole="header"
                                    color={colors.textSecondary}
                                    style={styles.monthLabel}
                                >
                                    {group.label} {selectedYear}
                                </AppText>

                                <Card style={styles.monthCard}>
                                    {group.expenses.map(
                                        (expense, index) => (
                                            <Fragment
                                                key={expense.id}
                                            >
                                                <ExpenseRow
                                                    expense={expense}
                                                />

                                                {index <
                                                    group.expenses.length - 1 &&
                                                    <Divider />
                                                }
                                            </Fragment>
                                        ),
                                    )}
                                </Card>
                            </View>
                        ))}
                    </View>
                )}
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    section: {
        gap: spacing.md,
    },

    transactionList: {
        gap: spacing.lg,
    },

    monthGroup: {
        gap: spacing.smPlus,
    },

    monthLabel: {
        ...typography.bodySmallMedium,
        includeFontPadding: false,
    },

    monthCard: {
        paddingVertical: 0,
    },

    emptyState: {
        alignItems: 'center',
        gap: spacing.md,
        paddingVertical: spacing.xxl,
    },

    emptyDescription: {
        fontSize: 13,
        lineHeight: 20,
        textAlign: 'center',
        includeFontPadding: false,
    },
});