import { filterExpensesByYear, getExpenseTotal, groupExpensesByMonth, isValidExpense } from '@/types/expense';
import type { Expense, ExpenseMonthGroup } from '@/types/expense';
import { isValidCurrencyCode } from '@/constants/currencies';
import type { CurrencyCode } from '@/constants/currencies';
import type { AppLocale } from '@/localization';

export type AnnualExpenseReport = {
    year: number;
    currency: CurrencyCode;
    locale: AppLocale;
    totalAmountMinor: number;
    transactionCount: number;
    groups: ExpenseMonthGroup[];
};

export function createAnnualExpenseReport(
    expenses: Expense[],
    year: number,
    currency: CurrencyCode,
    locale: AppLocale,
): AnnualExpenseReport {
    if (!Number.isInteger(year) || year < 2026 || year > new Date().getFullYear()) {
        throw new RangeError('Invalid reporting year.');
    }

    if (!isValidCurrencyCode(currency)) {
        throw new RangeError('Invalid reporting currency.');
    }

    const annualExpenses = filterExpensesByYear(expenses, year);

    for (const expense of annualExpenses) {
        if (!isValidExpense(expense)) {
            throw new Error(`Invalid expense record: ${expense.id}`);
        }

        if (expense.currency !== currency) {
            throw new Error('Expense currency does not match reporting currency.');
        }
    }

    const totalAmountMinor = getExpenseTotal(annualExpenses);

    if (!Number.isSafeInteger(totalAmountMinor)) {
        throw new RangeError('Annual expense total exceeds the supported range.');
    }

    return {
        year,
        currency,
        locale,
        totalAmountMinor,
        transactionCount: annualExpenses.length,
        groups: groupExpensesByMonth(annualExpenses, locale),
    };
}
