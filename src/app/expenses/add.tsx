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

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppButton } from '@/components/ui/AppButton';
import { FormField } from '@/components/ui/FormField';
import { DateField } from '@/components/ui/DateField';
import { SelectField } from '@/components/ui/SelectField';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { CurrencyAmountField } from '@/components/ui/CurrencyAmountField';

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
    spacing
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

    if (id && !expense) {
        return (
            <Screen>
                <Card>
                    <AppText
                        variant="h2"
                        accessibilityRole="header"
                    >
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
        isSaving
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

    const handleSave = async () => {
        if (isSaving) {
            return;
        }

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
            ? await updateExpense(expense.id, input)
            : await addExpense(input);

        if (!saved) {
            Alert.alert(
                'Unable to save',
                'The expense could not be saved. Please try again.',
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
                        isSaving
                            ? 'Saving...'
                            : isEditing
                                ? 'Save changes'
                                : 'Add expense'
                    }
                    icon="check"
                    segmented
                    loading={isSaving}
                    disabled={isSaving}
                    onPress={handleSave}
                />
            }
        >
            <ScreenHeader
                title={
                    isEditing
                        ? 'Edit expense'
                        : 'Add expense'
                }
                variant="secondary"
                onBack={() => {
                    if (!isSaving) {
                        router.back();
                    }
                }}
            />

            {/* Expense information */}

            <View style={styles.section}>
                <SectionHeader
                    title="Expense information"
                />

                <Card style={styles.form}>
                    <CurrencyAmountField
                        label="Amount"
                        required
                        editable={!isSaving}
                        value={amount}
                        onChangeText={setAmount}
                        currencySymbol={currency.symbol}
                        currencyCode={currency.code}
                        decimalPlaces={currency.decimalPlaces}
                    />

                    <FormField
                        label="Description"
                        required
                        editable={!isSaving}
                        value={description}
                        onChangeText={setDescription}
                        placeholder="e.g. Front brake pads"
                        maxLength={150}
                    />

                    <SelectField
                        label="Category"
                        required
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
                        required
                        value={date}
                        onChange={setDate}
                        maximumDate={new Date()}
                    />
                </Card>
            </View>

            {/* Payment information */}

            <View style={styles.section}>
                <SectionHeader
                    title="Payment information"
                />

                <Card style={styles.form}>
                    <FormField
                        label="Supplier / Store"
                        optional
                        editable={!isSaving}
                        value={supplier}
                        onChangeText={setSupplier}
                        placeholder="Enter supplier or store"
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
                </Card>
            </View>

            {/* Notes */}

            <View style={styles.section}>
                <SectionHeader title="Notes" />

                <Card>
                    <FormField
                        label="Additional information"
                        optional
                        editable={!isSaving}
                        value={notes}
                        onChangeText={setNotes}
                        placeholder="Additional expense information..."
                        multiline
                    />
                </Card>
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

    amountInput: {
        fontSize: 28,
        fontWeight: '700',
        color: colors.primary,
        minHeight: 72,
    },

    section: {
        gap: spacing.md,
    },

    form: {
        gap: spacing.lg,
    },
});