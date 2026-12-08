import {
    getTodayDate,
    isValidDate,
} from '@/types/garage';
import { currencyConfig } from '@/config/currency';
import {useRouter} from "expo-router";
import {useExpenses} from "@/context/ExpenseContext";
import {useState} from "react";

export const EXPENSE_CATEGORIES = [
    { value: 'bicycle', label: 'Bicycle purchase' },
    { value: 'parts', label: 'Spare parts' },
    { value: 'battery', label: 'Battery' },
    { value: 'repair', label: 'Repairs' },
    { value: 'maintenance', label: 'Maintenance' },
    { value: 'accessories', label: 'Accessories' },
    { value: 'other', label: 'Other' },
] as const;

export type ExpenseCategory =
    typeof EXPENSE_CATEGORIES[number]['value'];

export const PAYMENT_METHODS = [
    { value: 'cash', label: 'Cash' },
    { value: 'card', label: 'Credit / Debit card' },
    { value: 'bank-transfer', label: 'Bank transfer' },
    { value: 'other', label: 'Other' },
    { value: 'unspecified', label: 'Not specified' },
] as const;

export type PaymentMethod =
    typeof PAYMENT_METHODS[number]['value'];

export type ExpensePeriod =
    | 'month'
    | 'year'
    | 'all';

export type ExpenseSource =
    | {
    type: 'manual';
}
    | {
    type: 'service';
    recordId: string;
}
    | {
    type: 'replacement';
    recordId: string;
}
    | {
    type: 'part-purchase';
    recordId: string;
};

export type ExpenseInput = {
    description: string;
    category: ExpenseCategory;

    amountMinor: number;
    date: string;

    supplier?: string;
    paymentMethod: PaymentMethod;

    notes?: string;
};

export type Expense = ExpenseInput & {
    id: string;
    currency: string;

    source: ExpenseSource;

    receiptUris: string[];

    createdAt: string;
    updatedAt: string;
};

export function getExpenseCategoryLabel(
    category: ExpenseCategory,
): string {
    return EXPENSE_CATEGORIES.find(
        (item) => item.value === category,
    )?.label ?? 'Other';
}

export function getPaymentMethodLabel(
    method: PaymentMethod,
): string {
    return PAYMENT_METHODS.find(
        (item) => item.value === method,
    )?.label ?? 'Not specified';
}

export function parseExpenseAmount(
    value: string,
): number | null {
    const normalized = value
        .trim()
        .replace(',', '.');

    if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
        return null;
    }

    const [whole, fraction = ''] =
        normalized.split('.');

    const amountMinor =
        Number(whole) * 100 +
        Number(fraction.padEnd(2, '0'));

    if (
        !Number.isSafeInteger(amountMinor) ||
        amountMinor <= 0
    ) {
        return null;
    }

    return amountMinor;
}

export function formatMoney(
    amountMinor: number,
    symbol: string = currencyConfig.symbol,
): string {
    return `${symbol}${(amountMinor / 100).toLocaleString(
        currencyConfig.locale,
        {
            minimumFractionDigits:
            currencyConfig.decimalPlaces,

            maximumFractionDigits:
            currencyConfig.decimalPlaces,
        },
    )}`;
}

export function isValidExpense(
    input: ExpenseInput,
): boolean {
    return (
        input.description.trim().length > 0 &&

        EXPENSE_CATEGORIES.some(
            (item) => item.value === input.category,
        ) &&

        PAYMENT_METHODS.some(
            (item) => item.value === input.paymentMethod,
        ) &&

        Number.isSafeInteger(input.amountMinor) &&
        input.amountMinor > 0 &&

        isValidDate(input.date) &&
        input.date <= getTodayDate()
    );
}

export function filterExpensesByPeriod(
    expenses: Expense[],
    period: ExpensePeriod,
    referenceDate: string = getTodayDate(),
): Expense[] {
    if (period === 'all') {
        return [...expenses];
    }

    const prefix =
        period === 'month'
            ? referenceDate.slice(0, 7)
            : referenceDate.slice(0, 4);

    return expenses.filter(
        (expense) => expense.date.startsWith(prefix),
    );
}

export function getExpenseTotal(
    expenses: Expense[],
): number {
    return expenses.reduce(
        (total, expense) =>
            total + expense.amountMinor,
        0,
    );
}

export function sortExpenses(
    expenses: Expense[],
): Expense[] {
    return [...expenses].sort(
        (a, b) =>
            b.date.localeCompare(a.date) ||
            b.createdAt.localeCompare(a.createdAt),
    );
}

export function filterExpensesByYear(
    expenses: Expense[],
    year: number,
): Expense[] {
    const yearPrefix = `${year}-`;

    return expenses.filter(
        (expense) => expense.date.startsWith(yearPrefix),
    );
}

export function groupExpensesByMonth(
    expenses: Expense[],
): ExpenseMonthGroup[] {
    const groups = new Map<string, ExpenseMonthGroup>();

    for (const expense of sortExpenses(expenses)) {
        const key = expense.date.slice(0, 7);

        let group = groups.get(key);

        if (!group) {
            const date = new Date(`${key}-01T00:00:00`);

            group = {
                key,
                label: date.toLocaleDateString('en-US', {
                    month: 'long',
                }),
                expenses: [],
            };

            groups.set(key, group);
        }

        group.expenses.push(expense);
    }

    return Array.from(groups.values());
}

export type ExpenseMonthGroup = {
    key: string;
    label: string;
    expenses: Expense[];
};