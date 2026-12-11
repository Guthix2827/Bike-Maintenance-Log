import {
    createContext,
    useContext,
    useState,
    useRef,
    useEffect,
    type PropsWithChildren,
} from 'react';

import * as expenseRepository
    from '@/repositories/expenseRepository';

import type {
    Expense,
    ExpenseInput,
} from '@/types/expense';

import {
    useSettings,
} from '@/context/SettingsContext';

type ExpenseContextValue = {
    expenses: Expense[];

    isSaving: boolean;

    addExpense: (
        input: ExpenseInput,
    ) => Promise<boolean>;

    updateExpense: (
        id: string,
        input: ExpenseInput,
    ) => Promise<boolean>;

    deleteExpense: (
        id: string,
    ) => Promise<boolean>;
};

type ExpenseProviderProps = PropsWithChildren<{
    initialExpenses: Expense[];
}>;

const ExpenseContext =
    createContext<ExpenseContextValue | null>(
        null,
    );

export function ExpenseProvider({
                                    children,
                                    initialExpenses,
                                }: ExpenseProviderProps) {
    const { settings } = useSettings();

    const [expenses, setExpenses] =
        useState<Expense[]>(initialExpenses);

    const [isSaving, setIsSaving] =
        useState(false);

    const savingRef = useRef(false);

    const [onboardingSynchronized, setOnboardingSynchronized] =
        useState(settings.onboardingCompleted);

    useEffect(() => {
        if (
            !settings.onboardingCompleted ||
            onboardingSynchronized
        ) {
            return;
        }

        let active = true;

        savingRef.current = true;

        // Keep expense operations disabled during database synchronization.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setIsSaving(true);

        async function synchronizeExpenses() {
            try {
                const persistedExpenses =
                    await expenseRepository.getExpenses();

                if (active) {
                    setExpenses(persistedExpenses);
                    setOnboardingSynchronized(true);
                }
            } catch (error) {
                console.error(
                    'Failed to synchronize expenses after onboarding:',
                    error,
                );
            } finally {
                if (active) {
                    savingRef.current = false;
                    setIsSaving(false);
                }
            }
        }

        void synchronizeExpenses();

        return () => {
            active = false;
            savingRef.current = false;
        };
    }, [
        settings.onboardingCompleted,
        onboardingSynchronized,
    ]);

    async function persistExpenses(
        operation: () => Promise<Expense[]>,
    ): Promise<boolean> {
        if (savingRef.current) {
            return false;
        }

        savingRef.current = true;

        setIsSaving(true);

        try {
            const persistedExpenses =
                await operation();

            setExpenses(persistedExpenses);

            return true;
        } catch (error) {
            console.error(
                'Failed to persist expenses:',
                error,
            );

            return false;
        } finally {
            savingRef.current = false;

            setIsSaving(false);
        }
    }

    function addExpense(
        input: ExpenseInput,
    ): Promise<boolean> {
        return persistExpenses(
            () => expenseRepository.addExpense(input),
        );
    }

    function updateExpense(
        id: string,
        input: ExpenseInput,
    ): Promise<boolean> {
        return persistExpenses(
            () => expenseRepository.updateExpense(
                id,
                input,
            ),
        );
    }

    function deleteExpense(
        id: string,
    ): Promise<boolean> {
        return persistExpenses(
            () => expenseRepository.deleteExpense(id),
        );
    }

    return (
        <ExpenseContext.Provider value={{expenses, isSaving, addExpense, updateExpense, deleteExpense}}>
            {children}
        </ExpenseContext.Provider>
    );
}

export function useExpenses(): ExpenseContextValue {
    const context = useContext(ExpenseContext);

    if (!context) {
        throw new Error(
            'useExpenses must be used within ExpenseProvider',
        );
    }

    return context;
}