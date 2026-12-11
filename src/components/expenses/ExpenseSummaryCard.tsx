import { StyleSheet } from 'react-native';

import { Card } from '@/components/ui/Card';
import { AppButton } from '@/components/ui/AppButton';
import { Divider } from '@/components/ui/Divider';

import {
    ReportingYearSelector,
} from '@/components/ui/ReportingYearSelector';

import {
    CurrencyAmountSummary,
} from '@/components/ui/CurrencyAmountSummary';

import {formatCurrencyAmount} from '@/types/expense';
import { useCurrency } from '@/hooks/useCurrency';

type ExpenseSummaryCardProps = {
    year: number;
    totalAmountMinor: number;
    onYearChange: (year: number) => void;
    onAddExpense: () => void;
};

export function ExpenseSummaryCard({
                                       year,
                                       totalAmountMinor,
                                       onYearChange,
                                       onAddExpense,
                                   }: ExpenseSummaryCardProps) {
    const currency = useCurrency();

    const currentYear = new Date().getFullYear();

    return (
        <Card style={styles.card}>
            <ReportingYearSelector
                year={year}
                canSelectPreviousYear={year > 1000}
                canSelectNextYear={year < currentYear}
                onPreviousYear={() =>
                    onYearChange(year - 1)
                }
                onNextYear={() =>
                    onYearChange(year + 1)
                }
            />

            <Divider />

            <CurrencyAmountSummary
                label="Total expenses"
                currencyCode={currency.code}
                amount={formatCurrencyAmount(
                    totalAmountMinor,
                    currency.code,
                )}
            />

            <AppButton
                title="Add expense"
                icon="plus"
                onPress={onAddExpense}
            />
        </Card>
    );
}

const styles = StyleSheet.create({
    card: {
        gap: 14,
    },
});