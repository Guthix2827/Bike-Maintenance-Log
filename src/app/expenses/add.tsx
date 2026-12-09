import { useState } from 'react';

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
    ArrowLeft,
    Check,
    Camera,
} from 'lucide-react-native';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppButton } from '@/components/ui/AppButton';
import { FormField } from '@/components/ui/FormField';
import { DateField } from '@/components/ui/DateField';
import { SelectField } from '@/components/ui/SelectField';

import { useExpenses } from '@/context/ExpenseContext';

import {
    EXPENSE_CATEGORIES,
    PAYMENT_METHODS,
    parseExpenseAmount,
    formatExpenseAmount,
    type Expense,
    type ExpenseInput,
} from '@/types/expense';

import {
    getTodayDate,
    isValidDate,
} from '@/types/garage';

import {
    colors,
    spacing,
    radius,
} from '@/theme';

import { getCurrencyConfig } from '@/config/currency';
import { useCurrency } from '@/hooks/useCurrency';

type ExpenseFormProps = {
    expense?: Expense;
};

export default function ExpenseFormScreen() {
    const router = useRouter();

    const { id } = useLocalSearchParams<{
        id?: string;
    }>();

    const { expenses } = useExpenses();

    const expense = id
        ? expenses.find((item) => item.id === id)
        : undefined;

    if (
        id &&
        (!expense || expense.source.type !== 'manual')
    ) {
        return (
            <Screen>
                <Card>
                    <AppText variant="h2">
                        Expense unavailable
                    </AppText>

                    <AppText color={colors.textSecondary}>
                        This expense cannot be edited.
                    </AppText>

                    <AppButton
                        title="Go back"
                        onPress={() => router.back()}
                    />
                </Card>
            </Screen>
        );
    }

    return (
        <ExpenseForm
            key={expense?.id ?? 'new'}
            expense={expense}
        />
    );
}

function ExpenseForm({
                         expense,
                     }: ExpenseFormProps) {
    const router = useRouter();

    const {
        addExpense,
        updateExpense,
    } = useExpenses();

    const isEditing = expense !== undefined;

    const selectedCurrency = useCurrency();

    const currency = expense
        ? getCurrencyConfig(expense.currency)
        : selectedCurrency;

    const [amount, setAmount] = useState(
        expense
            ? formatExpenseAmount(
                expense.amountMinor,
                expense.currency,
            )
            : '',
    );

    const [description, setDescription] = useState(
        expense?.description ?? '',
    );

    const [category, setCategory] = useState<string>(
        expense?.category ?? '',
    );

    const [date, setDate] = useState(
        expense?.date ?? getTodayDate(),
    );

    const [supplier, setSupplier] = useState(
        expense?.supplier ?? '',
    );

    const [paymentMethod, setPaymentMethod] =
        useState<string>(
            expense?.paymentMethod ?? 'unspecified',
        );

    const [notes, setNotes] = useState(
        expense?.notes ?? '',
    );

    const handleSave = () => {
        const amountMinor = parseExpenseAmount(
            amount,
            currency.code,
        );

        if (amountMinor === null) {
            const message =
                currency.decimalPlaces === 0
                    ? 'Enter a whole number greater than zero.'
                    : `Enter an amount greater than zero, with up to ${currency.decimalPlaces} decimal places.`;

            Alert.alert(
                'Invalid amount',
                message,
            );

            return;
        }

        if (description.trim() === '') {
            Alert.alert(
                'Missing description',
                'Please enter an expense description.',
            );

            return;
        }

        const selectedCategory =
            EXPENSE_CATEGORIES.find(
                (item) => item.value === category,
            );

        if (!selectedCategory) {
            Alert.alert(
                'Missing category',
                'Please select an expense category.',
            );

            return;
        }

        const selectedPaymentMethod =
            PAYMENT_METHODS.find(
                (item) => item.value === paymentMethod,
            );

        if (!selectedPaymentMethod) {
            Alert.alert(
                'Invalid payment method',
                'Please select a valid payment method.',
            );

            return;
        }

        if (
            !isValidDate(date) ||
            date > getTodayDate()
        ) {
            Alert.alert(
                'Invalid date',
                'Select a valid expense date that is not in the future.',
            );

            return;
        }

        const input: ExpenseInput = {
            description: description.trim(),

            amountMinor,

            category: selectedCategory.value,

            date,

            supplier: supplier.trim() || undefined,

            paymentMethod: selectedPaymentMethod.value,

            notes: notes.trim() || undefined,
        };

        const saved = expense
            ? updateExpense(expense.id, input)
            : addExpense(input);

        if (!saved) {
            Alert.alert(
                'Unable to save',
                'Please check the expense information.',
            );

            return;
        }

        router.back();
    };

    return (
        <Screen
            footer={
                <AppButton
                    title={
                        isEditing
                            ? 'Save changes'
                            : 'Add expense'
                    }
                    onPress={handleSave}
                />
            }
        >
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
                    {isEditing
                        ? 'Edit expense'
                        : 'Add expense'}
                </AppText>
            </View>

            <View style={styles.section}>
                <AppText variant="h3">
                    Expense information
                </AppText>

                <FormField
                    label={`Amount (${currency.symbol})`}
                    value={amount}
                    onChangeText={setAmount}
                    keyboardType={
                        currency.decimalPlaces === 0
                            ? 'number-pad'
                            : 'decimal-pad'
                    }
                    placeholder={
                        (0).toFixed(currency.decimalPlaces)
                    }
                    style={styles.amountInput}
                    maxLength={14}
                />

                <FormField
                    label="Description"
                    value={description}
                    onChangeText={setDescription}
                    placeholder="e.g. Front brake pads"
                    maxLength={150}
                />

                <SelectField
                    label="Category"
                    value={category}
                    onChange={setCategory}
                    placeholder="Select category"
                    options={EXPENSE_CATEGORIES.map(
                        (item) => ({
                            label: item.label,
                            value: item.value,
                        }),
                    )}
                />

                <DateField
                    label="Expense date"
                    value={date}
                    onChange={setDate}
                    maximumDate={new Date()}
                />
            </View>

            <View style={styles.divider} />

            <View style={styles.section}>
                <AppText variant="h3">
                    Payment information
                </AppText>

                <FormField
                    label="Supplier / Store"
                    value={supplier}
                    onChangeText={setSupplier}
                    placeholder="Optional"
                    maxLength={150}
                />

                <SelectField
                    label="Payment method"
                    value={paymentMethod}
                    onChange={setPaymentMethod}
                    options={PAYMENT_METHODS.map(
                        (item) => ({
                            label: item.label,
                            value: item.value,
                        }),
                    )}
                />
            </View>

            <View style={styles.divider} />

            <View style={styles.section}>
                <AppText variant="h3">
                    Receipt / Invoice
                </AppText>

                <View style={styles.receiptPlaceholder}>
                    <Camera
                        size={30}
                        color={colors.textMuted}
                    />

                    <AppText
                        variant="label"
                        color={colors.textSecondary}
                    >
                        Attach receipt
                    </AppText>

                    <AppText
                        variant="caption"
                        color={colors.textMuted}
                    >
                        Coming soon
                    </AppText>
                </View>
            </View>

            <View style={styles.section}>
                <FormField
                    label="Notes"
                    value={notes}
                    onChangeText={setNotes}
                    placeholder="Optional notes..."
                    multiline
                />
            </View>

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

    section: {
        gap: spacing.md,
    },

    amountInput: {
        fontSize: 28,
        fontWeight: '700',
        color: colors.primary,
        minHeight: 72,
    },

    divider: {
        height: 1,
        backgroundColor: colors.divider,
    },

    receiptPlaceholder: {
        minHeight: 120,

        borderWidth: 1,
        borderStyle: 'dashed',
        borderColor: colors.border,
        borderRadius: radius.lg,

        backgroundColor: colors.surface,

        alignItems: 'center',
        justifyContent: 'center',

        gap: spacing.sm,
        padding: spacing.lg,
    },
});