import {
    createContext,
    useContext,
    useReducer,
    type PropsWithChildren, useRef, useEffect,
} from 'react';

import {
    isValidExpense,
    type Expense,
    type ExpenseInput,
} from '@/types/expense';
import { useSettings } from '@/context/SettingsContext';

import { createMockExpenses } from '@/mocks/expenses';
import { developmentConfig } from '@/config/development';

type ExpenseAction =
    | {
    type: 'ADD_EXPENSE';
    payload: Expense;
}
    | {
    type: 'UPDATE_EXPENSE';
    payload: {
        id: string;
        input: ExpenseInput;
        updatedAt: string;
    };
}
    | {
    type: 'DELETE_EXPENSE';
    payload: {
        id: string;
    };
}
    | {
    type: 'INITIALIZE_EXPENSES';
    payload: Expense[];
};

type ExpenseContextValue = {
    expenses: Expense[];
    addExpense: (input: ExpenseInput) => boolean;
    updateExpense: (id: string, input: ExpenseInput) => boolean;
    deleteExpense: (id: string) => boolean;
};

const ExpenseContext =
    createContext<ExpenseContextValue | null>(
        null,
    );

function expenseReducer(
    state: Expense[],
    action: ExpenseAction,
): Expense[] {
    switch (action.type) {
        case 'ADD_EXPENSE': {
            if (!isValidExpense(action.payload)) {
                return state;
            }

            if (
                state.some(
                    (expense) =>
                        expense.id === action.payload.id,
                )
            ) {
                return state;
            }

            return [
                action.payload,
                ...state,
            ];
        }

        case 'UPDATE_EXPENSE': {
            const { id, input, updatedAt } = action.payload;

            if (!isValidExpense(input)) {
                return state;
            }

            return state.map((expense) => {
                if (
                    expense.id !== id ||
                    expense.source.type !== 'manual'
                ) {
                    return expense;
                }

                return {
                    ...expense,
                    ...input,
                    description: input.description.trim(),
                    supplier: input.supplier?.trim() || undefined,
                    notes: input.notes?.trim() || undefined,
                    updatedAt,
                };
            });
        }

        case 'DELETE_EXPENSE': {
            return state.filter(
                (expense) =>
                    expense.id !== action.payload.id ||
                    expense.source.type !== 'manual',
            );
        }

        case 'INITIALIZE_EXPENSES':
            return action.payload;

        default:
            return state;
    }
}

export function ExpenseProvider({children}: PropsWithChildren) {
    const { settings } = useSettings();

    const [expenses, dispatch] = useReducer(
        expenseReducer,
        settings.currency,
        (currency) =>
            developmentConfig.useMockData &&
            settings.onboardingCompleted
                ? createMockExpenses(currency)
                : [],
    );

    const initialized = useRef(
        settings.onboardingCompleted,
    );

    useEffect(() => {
        if (
            !settings.onboardingCompleted ||
            initialized.current
        ) {
            return;
        }

        initialized.current = true;

        dispatch({
            type: 'INITIALIZE_EXPENSES',
            payload: developmentConfig.useMockData
                ? createMockExpenses(settings.currency)
                : [],
        });
    }, [
        settings.onboardingCompleted,
        settings.currency,
    ]);

    const addExpense = (
        input: ExpenseInput,
    ): boolean => {
        if (!isValidExpense(input)) {
            return false;
        }

        const now = new Date().toISOString();

        const expense: Expense = {
            ...input,

            id: `${Date.now()}-${Math.random()
                .toString(36)
                .slice(2)}`,

            description: input.description.trim(),

            supplier:
                input.supplier?.trim() || undefined,

            notes:
                input.notes?.trim() || undefined,

            currency: settings.currency,

            source: {
                type: 'manual',
            },

            receiptUris: [],

            createdAt: now,
            updatedAt: now,
        };

        dispatch({
            type: 'ADD_EXPENSE',
            payload: expense,
        });

        return true;
    };

    function updateExpense(
        id: string,
        input: ExpenseInput,
    ): boolean {
        const expense = expenses.find(
            (item) => item.id === id,
        );

        if (
            !expense ||
            expense.source.type !== 'manual' ||
            !isValidExpense(input)
        ) {
            return false;
        }

        dispatch({
            type: 'UPDATE_EXPENSE',
            payload: {
                id,
                input,
                updatedAt: new Date().toISOString(),
            },
        });

        return true;
    }

    function deleteExpense(id: string): boolean {
        const expense = expenses.find(
            (item) => item.id === id,
        );

        if (
            !expense ||
            expense.source.type !== 'manual'
        ) {
            return false;
        }

        dispatch({
            type: 'DELETE_EXPENSE',
            payload: { id },
        });

        return true;
    }

    return (
        <ExpenseContext.Provider
            value={{
                expenses,
                addExpense,
                updateExpense,
                deleteExpense
            }}
        >
            {children}
        </ExpenseContext.Provider>
    );
}

export function useExpenses() {
    const context = useContext(ExpenseContext);

    if (!context) {
        throw new Error(
            'useExpenses must be used within ExpenseProvider',
        );
    }

    return context;
}