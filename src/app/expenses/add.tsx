import { useLocalization as useUiLocalization } from '@/localization';
import { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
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
import { getTodayDate, isValidDate } from '@/types/garage';
import { colors, spacing } from '@/theme';
import { getCurrencyConfig } from '@/config/currency';
import { useCurrency } from '@/hooks/useCurrency';

type ExpenseFormProps = { expense?: Expense };

export default function ExpenseFormScreen() {
    const { t: localize } = useUiLocalization();
    const router = useRouter();
    const { id } = useLocalSearchParams<{ id?: string }>();
    const { expenses } = useExpenses();
    const expense = id ? expenses.find(item => item.id === id) : undefined;

    if (id && !expense) {
        return (
            <Screen>
                <Card>
                    <AppText variant="h2" accessibilityRole="header">
                        {localize('remaining.expense_unavailable')}
                    </AppText>
                    <AppText color={colors.textSecondary}>{localize('ui.this_expense_cannot_be_edited')}</AppText>
                    <AppButton title={localize('ui.go_back')} onPress={() => router.back()} />
                </Card>
            </Screen>
        );
    }

    return <ExpenseForm key={expense?.id ?? 'new'} expense={expense} />;
}

function ExpenseForm({ expense }: ExpenseFormProps) {
    const { t: localize } = useUiLocalization();
    const router = useRouter();
    const { addExpense, updateExpense, isSaving } = useExpenses();
    const isEditing = expense !== undefined;
    const selectedCurrency = useCurrency();
    const currency = expense ? getCurrencyConfig(expense.currency) : selectedCurrency;
    const [amount, setAmount] = useState(expense ? formatExpenseAmount(expense.amountMinor, expense.currency) : '');
    const [description, setDescription] = useState(expense?.description ?? '');
    const [category, setCategory] = useState<string>(expense?.category ?? '');
    const [date, setDate] = useState(expense?.date ?? getTodayDate());
    const [supplier, setSupplier] = useState(expense?.supplier ?? '');
    const [paymentMethod, setPaymentMethod] = useState<string>(expense?.paymentMethod ?? 'unspecified');
    const [notes, setNotes] = useState(expense?.notes ?? '');
    const handleSave = async () => {
        if (isSaving) {
            return;
        }

        const amountMinor = parseExpenseAmount(amount, currency.code);

        if (amountMinor === null) {
            const message =
                currency.decimalPlaces === 0
                    ? localize('review.enter_a_whole_number_greater_than_zero')
                    : localize('review.decimal_amount', { count: currency.decimalPlaces });
            Alert.alert(localize('remaining.invalid_amount'), message);
            return;
        }

        if (description.trim() === '') {
            Alert.alert(
                localize('remaining.missing_description'),
                localize('remaining.please_enter_an_expense_description'),
            );
            return;
        }

        const selectedCategory = EXPENSE_CATEGORIES.find(item => item.value === category);

        if (!selectedCategory) {
            Alert.alert(
                localize('remaining.missing_category'),
                localize('remaining.please_select_an_expense_category'),
            );
            return;
        }

        const selectedPaymentMethod = PAYMENT_METHODS.find(item => item.value === paymentMethod);

        if (!selectedPaymentMethod) {
            Alert.alert(
                localize('remaining.invalid_payment_method'),
                localize('remaining.please_select_a_valid_payment_method'),
            );
            return;
        }

        if (!isValidDate(date) || date > getTodayDate()) {
            Alert.alert(
                localize('remaining.invalid_date'),
                localize('remaining.select_a_valid_expense_date_that_is_not_in_the_future'),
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
        const saved = expense ? await updateExpense(expense.id, input) : await addExpense(input);

        if (!saved) {
            Alert.alert(
                localize('remaining.unable_to_save'),
                localize('remaining.the_expense_could_not_be_saved_please_try_again'),
            );
            return;
        }

        router.back();
    };

    return (
        <Screen
            testID="expense-form-screen"
            footer={
                <AppButton
                    testID="expense-save"
                    title={
                        isSaving
                            ? localize('remaining.saving')
                            : isEditing
                              ? localize('review.save_changes')
                              : localize('review.add_expense')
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
                title={isEditing ? localize('review.edit_expense') : localize('review.add_expense')}
                variant="secondary"
                onBack={() => {
                    if (!isSaving) {
                        router.back();
                    }
                }}
            />
            {/* Expense information */}
            <View style={styles.section}>
                <SectionHeader title={localize('ui.expense_information')} />
                <Card style={styles.form}>
                    <CurrencyAmountField
                        testID="expense-amount"
                        label={localize('ui.amount')}
                        required
                        editable={!isSaving}
                        value={amount}
                        onChangeText={setAmount}
                        currencySymbol={currency.symbol}
                        currencyCode={currency.code}
                        decimalPlaces={currency.decimalPlaces}
                    />
                    <FormField
                        testID="expense-description"
                        label={localize('ui.description')}
                        required
                        editable={!isSaving}
                        value={description}
                        onChangeText={setDescription}
                        placeholder={localize('ui.e_g_front_brake_pads')}
                        maxLength={150}
                    />
                    <SelectField
                        testID="expense-category"
                        label={localize('ui.category')}
                        required
                        value={category}
                        onChange={setCategory}
                        placeholder={localize('ui.select_category')}
                        options={EXPENSE_CATEGORIES.map(item => ({
                            label: localize(`categories.${item.value}`),
                            value: item.value,
                        }))}
                    />
                    <DateField
                        testID="expense-date"
                        label={localize('ui.expense_date')}
                        required
                        value={date}
                        onChange={setDate}
                        minimumDate={new Date(2026, 0, 1)}
                        maximumDate={new Date()}
                    />
                </Card>
            </View>
            {/* Payment information */}
            <View style={styles.section}>
                <SectionHeader title={localize('ui.payment_information')} />
                <Card style={styles.form}>
                    <FormField
                        testID="expense-supplier"
                        label={localize('ui.supplier_store')}
                        optional
                        editable={!isSaving}
                        value={supplier}
                        onChangeText={setSupplier}
                        placeholder={localize('ui.enter_supplier_or_store')}
                        maxLength={150}
                    />
                    <SelectField
                        testID="expense-payment"
                        label={localize('ui.payment_method')}
                        value={paymentMethod}
                        onChange={setPaymentMethod}
                        options={PAYMENT_METHODS.map(item => ({
                            label: localize(`payments.${item.value}`),
                            value: item.value,
                        }))}
                    />
                </Card>
            </View>
            {/* Notes */}
            <View style={styles.section}>
                <SectionHeader title={localize('ui.notes')} />
                <Card>
                    <FormField
                        testID="expense-notes"
                        optional
                        editable={!isSaving}
                        value={notes}
                        onChangeText={setNotes}
                        multiline
                    />
                </Card>
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    backButton: { width: 36, height: 48, alignItems: 'flex-start', justifyContent: 'center' },
    flex: { flex: 1 },
    amountInput: { fontSize: 28, fontWeight: '700', color: colors.primary, minHeight: 72 },
    section: { gap: spacing.md },
    form: { gap: spacing.lg },
});
