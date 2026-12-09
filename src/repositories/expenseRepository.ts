import {
    desc,
    eq,
} from 'drizzle-orm';

import {
    getDatabase,
    type Database,
} from '@/database/client';

import {
    expenses,
    appSettings,
    type ExpenseRow,
} from '@/database/schema';

import {
    toNullableText,
    toOptionalText,
    timestampToIso,
} from '@/database/conversions';

import {
    isValidCurrencyCode,
} from '@/constants/currencies';

import {
    isValidExpense,
    type Expense,
    type ExpenseInput,
} from '@/types/expense';

import {
    generateId,
} from '@/utils/id';

type ExpenseTransaction = Parameters<
    Parameters<Database['transaction']>[0]
>[0];

function mapExpenseRow(
    row: ExpenseRow,
): Expense {
    const expense: Expense = {
        id: row.id,

        description:
        row.description,

        category:
        row.category,

        amountMinor:
        row.amountMinor,

        currency:
        row.currency,

        date:
        row.date,

        supplier:
            toOptionalText(row.supplier),

        paymentMethod:
        row.paymentMethod,

        notes:
            toOptionalText(row.notes),

        createdAt:
            timestampToIso(row.createdAt),

        updatedAt:
            timestampToIso(row.updatedAt),
    };

    if (
        !isValidExpense(expense) ||
        !isValidCurrencyCode(expense.currency)
    ) {
        throw new Error(
            'Stored expense record is invalid.',
        );
    }

    return expense;
}

function mapExpenseInput(
    input: ExpenseInput,
) {
    if (!isValidExpense(input)) {
        throw new RangeError(
            'Invalid expense input.',
        );
    }

    return {
        description:
            input.description.trim(),

        category:
        input.category,

        amountMinor:
        input.amountMinor,

        date:
        input.date,

        supplier:
            toNullableText(input.supplier),

        paymentMethod:
        input.paymentMethod,

        notes:
            toNullableText(input.notes),
    };
}

function readExpenses(
    tx: ExpenseTransaction,
): Expense[] {
    const rows = tx
        .select()
        .from(expenses)
        .orderBy(
            desc(expenses.date),
            desc(expenses.createdAt),
            desc(expenses.id),
        )
        .all();

    return rows.map(mapExpenseRow);
}

export async function getExpenses(): Promise<Expense[]> {
    return getDatabase().transaction(
        (tx) => readExpenses(tx),
    );
}

export async function getExpense(
    expenseId: string,
): Promise<Expense | null> {
    const row = getDatabase()
        .select()
        .from(expenses)
        .where(
            eq(expenses.id, expenseId),
        )
        .get();

    return row
        ? mapExpenseRow(row)
        : null;
}

export async function addExpense(
    input: ExpenseInput,
): Promise<Expense[]> {
    const values = mapExpenseInput(input);

    return getDatabase().transaction((tx) => {
        const settings = tx
            .select({
                currency:
                appSettings.currency,

                onboardingCompleted:
                appSettings.onboardingCompleted,
            })
            .from(appSettings)
            .where(
                eq(appSettings.id, 1),
            )
            .get();

        if (!settings) {
            throw new Error(
                'Application settings have not been initialized.',
            );
        }

        if (!settings.onboardingCompleted) {
            throw new Error(
                'Onboarding must be completed before adding expenses.',
            );
        }

        if (!isValidCurrencyCode(settings.currency)) {
            throw new Error(
                'Invalid application currency.',
            );
        }

        const now = Date.now();

        const row = tx
            .insert(expenses)
            .values({
                ...values,

                id: generateId(),

                currency:
                settings.currency,

                createdAt: now,

                updatedAt: now,
            })
            .returning()
            .get();

        if (!row) {
            throw new Error(
                'Failed to create expense.',
            );
        }

        return readExpenses(tx);
    });
}

export async function updateExpense(
    expenseId: string,
    input: ExpenseInput,
): Promise<Expense[]> {
    const values = mapExpenseInput(input);

    return getDatabase().transaction((tx) => {
        const row = tx
            .update(expenses)
            .set({
                ...values,

                updatedAt: Date.now(),
            })
            .where(
                eq(expenses.id, expenseId),
            )
            .returning()
            .get();

        if (!row) {
            throw new Error(
                'Expense not found.',
            );
        }

        return readExpenses(tx);
    });
}

export async function deleteExpense(
    expenseId: string,
): Promise<Expense[]> {
    return getDatabase().transaction((tx) => {
        const row = tx
            .delete(expenses)
            .where(
                eq(expenses.id, expenseId),
            )
            .returning({
                id: expenses.id,
            })
            .get();

        if (!row) {
            throw new Error(
                'Expense not found.',
            );
        }

        return readExpenses(tx);
    });
}