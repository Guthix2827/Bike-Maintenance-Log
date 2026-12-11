import {
    View,
    StyleSheet,
    Alert,
} from 'react-native';

import {
    useRouter,
    useLocalSearchParams,
} from 'expo-router';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppButton } from '@/components/ui/AppButton';
import { IconButton } from '@/components/ui/IconButton';
import { Divider } from '@/components/ui/Divider';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SectionHeader } from '@/components/ui/SectionHeader';

import {
    ExpenseInfoRow,
} from '@/components/expenses/ExpenseInfoRow';

import {
    expenseCategoryIcons,
} from '@/components/expenses/expenseIcons';

import { useExpenses } from '@/context/ExpenseContext';
import { useLocalization } from '@/localization';

import {
    formatCurrencyAmount,
    getExpenseCategoryLabel,
    getPaymentMethodLabel,
} from '@/types/expense';

import { formatDate } from '@/types/garage';

import {
    typography,
    colors,
    spacing,
    radius,
} from '@/theme';

export default function ExpenseDetailsScreen() {
    const router = useRouter();

    const { direction } = useLocalization();

    const { id } = useLocalSearchParams<{
        id: string;
    }>();

    const {
        expenses,
        deleteExpense,
        isSaving,
    } = useExpenses();

    const expense = expenses.find(
        (item) => item.id === id,
    );

    if (!expense) {
        return (
            <Screen>
                <ScreenHeader
                    title="Expense details"
                    variant="secondary"
                    onBack={() => router.back()}
                />

                <Card style={styles.emptyState}>
                    <AppIcon
                        name="receipt"
                        size={44}
                        color={colors.textMuted}
                    />

                    <AppText
                        variant="h3"
                        accessibilityRole="header"
                        style={styles.centered}
                    >
                        Expense not found
                    </AppText>

                    <AppText
                        color={colors.textSecondary}
                        style={styles.centered}
                    >
                        This expense is no longer available.
                    </AppText>
                </Card>
            </Screen>
        );
    }

    const amount = formatCurrencyAmount(
        expense.amountMinor,
        expense.currency,
    );

    const date = formatDate(expense.date);

    const handleDelete = () => {
        if (isSaving) {
            return;
        }

        Alert.alert(
            'Delete expense?',
            `You are about to permanently delete the following expense:\n\n${expense.description}\nAmount: ${amount}\nDate: ${date}\n\nThis action cannot be undone.`,
            [
                {
                    text: 'Cancel',
                    style: 'cancel',
                },
                {
                    text: 'Delete',
                    style: 'destructive',

                    onPress: async () => {
                        const deleted = await deleteExpense(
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
            <ScreenHeader
                title="Expense details"
                variant="secondary"
                onBack={() => {
                    if (!isSaving) {
                        router.back();
                    }
                }}
                action={
                    <IconButton
                        icon="edit"
                        variant="muted"
                        accessibilityLabel="Edit expense"
                        disabled={isSaving}
                        onPress={() =>
                            router.push({
                                pathname: '/expenses/add',
                                params: {
                                    id: expense.id,
                                },
                            })
                        }
                        style={styles.editButton}
                    />
                }
            />

            {/* Expense overview */}

            <Card style={styles.hero}>
                <View
                    style={[
                        styles.heroOverview,
                        { direction },
                    ]}
                >
                    <View style={styles.heroIcon}>
                        <AppIcon
                            name={
                                expenseCategoryIcons[
                                    expense.category
                                    ]
                            }
                            size={48}
                            color={colors.primary}
                        />
                    </View>

                    <View style={styles.heroDetails}>
                        <AppText
                            accessibilityRole="header"
                            style={styles.heroTitle}
                        >
                            {expense.description}
                        </AppText>

                        <AppText
                            color={colors.textSecondary}
                            style={styles.heroCategory}
                        >
                            {getExpenseCategoryLabel(
                                expense.category,
                            )}
                        </AppText>
                    </View>
                </View>

                <Divider />

                <View style={styles.infoRows}>
                    <ExpenseInfoRow
                        label="Expense amount"
                        value={amount}
                        currency
                        currencyCode={expense.currency}
                    />

                    <ExpenseInfoRow
                        label="Expense date"
                        value={date}
                    />
                </View>
            </Card>

            {/* Expense information */}

            <View style={styles.section}>
                <SectionHeader
                    title="Expense information"
                />

                <Card style={styles.infoRows}>
                    <ExpenseInfoRow
                        label="Supplier"
                        value={
                            expense.supplier ||
                            'Not specified'
                        }
                    />

                    <ExpenseInfoRow
                        label="Payment method"
                        value={getPaymentMethodLabel(
                            expense.paymentMethod,
                        )}
                    />
                </Card>
            </View>

            {/* Notes */}

            <View style={styles.section}>
                <SectionHeader title="Notes" />

                <Card>
                    <AppText
                        color={
                            expense.notes
                                ? colors.text
                                : colors.textSecondary
                        }
                        style={styles.notes}
                    >
                        {expense.notes ||
                            'No notes recorded.'}
                    </AppText>
                </Card>
            </View>

            {/* Delete expense */}

            <AppButton
                title={
                    isSaving
                        ? 'Deleting...'
                        : 'Delete Expense'
                }
                variant="destructive"
                disabled={isSaving}
                loading={isSaving}
                onPress={handleDelete}
            />
        </Screen>
    );
}

const styles = StyleSheet.create({
    editButton: {
        borderWidth: 1,
        borderColor: colors.primaryTrack,
    },

    hero: {
        gap: spacing.mdPlus,
    },

    heroOverview: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },

    heroIcon: {
        width: 60,
        height: 60,
        flexShrink: 0,

        borderRadius: radius.md,
        backgroundColor: colors.primaryMuted,

        alignItems: 'center',
        justifyContent: 'center',
    },

    heroDetails: {
        flex: 1,
        minWidth: 0,
        gap: spacing.xsPlus,
    },

    heroTitle: {
        ...typography.cardTitle,
        includeFontPadding: false,
    },

    heroCategory: {
        fontSize: typography.captionCompact.fontSize,
        lineHeight: typography.captionCompact.lineHeight,
        includeFontPadding: false,
    },

    infoRows: {
        gap: spacing.md,
    },

    section: {
        gap: spacing.md,
    },

    notes: {
        fontSize: typography.bodySmall.fontSize,
        lineHeight: typography.bodySmall.lineHeight,
        includeFontPadding: false,
    },

    emptyState: {
        alignItems: 'center',
        gap: spacing.md,
        paddingVertical: spacing.xxl,
    },

    centered: {
        textAlign: 'center',
    },
});