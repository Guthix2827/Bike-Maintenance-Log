import { eq } from 'drizzle-orm';

import {
    getDatabase,
    type Database,
} from '@/database/client';

import {
    appSettings,
    expenses,
    developmentSeeds,
    type NewExpenseRow,
} from '@/database/schema';

import {
    isoToTimestamp,
    toNullableText,
} from '@/database/conversions';

import {
    developmentConfig,
} from '@/config/development';

import {
    createMockExpenses,
} from '@/mocks/expenses';

import {
    isValidCurrencyCode,
} from '@/constants/currencies';

import {
    isValidExpense,
} from '@/types/expense';

import {
    generateId,
} from '@/utils/id';

type DevelopmentTransaction = Parameters<
    Parameters<Database['transaction']>[0]
>[0];

const MOCK_EXPENSES_SEED_KEY =
    'mock-expenses-v1';

export function seedMockExpenses(
    tx: DevelopmentTransaction,
): void {
    if (!developmentConfig.useMockData) {
        return;
    }

    const existingSeed = tx
        .select({
            key: developmentSeeds.key,
        })
        .from(developmentSeeds)
        .where(
            eq(
                developmentSeeds.key,
                MOCK_EXPENSES_SEED_KEY,
            ),
        )
        .get();

    if (existingSeed) {
        return;
    }

    const settings = tx
        .select({
            currency: appSettings.currency,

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
        return;
    }

    if (!isValidCurrencyCode(settings.currency)) {
        throw new Error(
            'Invalid application currency.',
        );
    }

    const existingExpense = tx
        .select({
            id: expenses.id,
        })
        .from(expenses)
        .limit(1)
        .get();

    if (!existingExpense) {
        const mockExpenses = createMockExpenses(
            settings.currency,
        );

        const rows: NewExpenseRow[] =
            mockExpenses.map((expense) => {
                if (!isValidExpense(expense)) {
                    throw new Error(
                        `Invalid mock expense: ${expense.description}`,
                    );
                }

                return {
                    id: generateId(),

                    description:
                        expense.description.trim(),

                    category:
                    expense.category,

                    amountMinor:
                    expense.amountMinor,

                    currency:
                    settings.currency,

                    date:
                    expense.date,

                    supplier:
                        toNullableText(expense.supplier),

                    paymentMethod:
                    expense.paymentMethod,

                    notes:
                        toNullableText(expense.notes),

                    createdAt:
                        isoToTimestamp(expense.createdAt),

                    updatedAt:
                        isoToTimestamp(expense.updatedAt),
                };
            });

        if (rows.length > 0) {
            tx.insert(expenses)
                .values(rows)
                .run();
        }
    }

    tx.insert(developmentSeeds)
        .values({
            key: MOCK_EXPENSES_SEED_KEY,

            seededAt: Date.now(),
        })
        .run();
}

export function seedDevelopmentData(): void {
    if (!developmentConfig.useMockData) {
        return;
    }

    getDatabase().transaction((tx) => {
        seedMockExpenses(tx);
    });
}