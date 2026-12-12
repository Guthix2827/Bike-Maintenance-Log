import { describe, expect, it } from 'vitest';
import {
    parseExpenseAmount,
    formatExpenseAmount,
    formatCurrencyAmount,
    isValidExpense,
    filterExpensesByPeriod,
    filterExpensesByYear,
    getExpenseTotal,
    sortExpenses,
    groupExpensesByMonth,
    type Expense,
} from '@/types/expense';

const expense: Expense = {
    id: 'expense-1',
    description: 'Brake pads',
    category: 'parts',
    amountMinor: 12550,
    currency: 'ILS',
    date: '2026-01-10',
    paymentMethod: 'cash',
    createdAt: '2026-01-10T10:00:00Z',
    updatedAt: '2026-01-10T10:00:00Z',
};

describe('parseExpenseAmount', () => {
    it.each([
        ['125', 12500],
        ['125.5', 12550],
        ['125.50', 12550],
        ['125,50', 12550],
        ['0.01', 1],
        ['0.1', 10],
        [' 125.50 ', 12550],
        ['001.25', 125],
    ])('converts %s into minor units', (value, expected) => {
        expect(parseExpenseAmount(value, 'ILS')).toBe(expected);
    });

    it.each([
        '',
        ' ',
        '0',
        '0.00',
        '-10',
        '+10',
        '12.345',
        '12.',
        '.50',
        'abc',
        '1e3',
        '1,000.00',
        '1 000',
        'Infinity',
        'NaN',
    ])('rejects invalid amount: %s', value => {
        expect(parseExpenseAmount(value, 'ILS')).toBeNull();
    });

    it('supports currencies without decimal places', () => {
        expect(parseExpenseAmount('125', 'JPY')).toBe(125);
        expect(parseExpenseAmount('125.50', 'JPY')).toBeNull();
    });

    it('supports currencies with three decimal places', () => {
        expect(parseExpenseAmount('12.345', 'KWD')).toBe(12345);
        expect(parseExpenseAmount('12.3', 'KWD')).toBe(12300);
        expect(parseExpenseAmount('12.3456', 'KWD')).toBeNull();
    });

    it('accepts the maximum safe integer amount', () => {
        expect(parseExpenseAmount('90071992547409.91', 'ILS')).toBe(Number.MAX_SAFE_INTEGER);
    });

    it('rejects amounts exceeding the safe integer range', () => {
        expect(parseExpenseAmount('90071992547409.92', 'ILS')).toBeNull();
    });
});

describe('formatExpenseAmount', () => {
    it.each([
        [0, '0.00'],
        [1, '0.01'],
        [10, '0.10'],
        [100, '1.00'],
        [12550, '125.50'],
    ])('formats %s minor units', (amountMinor, expected) => {
        expect(formatExpenseAmount(amountMinor, 'ILS')).toBe(expected);
    });

    it('formats currencies without decimal places', () => {
        expect(formatExpenseAmount(125, 'JPY')).toBe('125');
    });

    it('formats currencies with three decimal places', () => {
        expect(formatExpenseAmount(1, 'KWD')).toBe('0.001');
        expect(formatExpenseAmount(12345, 'KWD')).toBe('12.345');
    });

    it('preserves precision when converting amounts back and forth', () => {
        const amountMinor = 123456789;

        expect(parseExpenseAmount(formatExpenseAmount(amountMinor, 'ILS'), 'ILS')).toBe(amountMinor);
    });
});

describe('formatCurrencyAmount', () => {
    it('formats US dollars', () => {
        expect(formatCurrencyAmount(12550, 'USD')).toBe('$125.50');
    });

    it('formats euros', () => {
        expect(formatCurrencyAmount(12550, 'EUR')).toBe('€125.50');
    });

    it('formats Japanese yen without decimal places', () => {
        expect(formatCurrencyAmount(125, 'JPY')).toBe('¥125');
    });

    it('formats large amounts with grouping separators', () => {
        expect(formatCurrencyAmount(123456789, 'USD')).toBe('$1,234,567.89');
    });
});

describe('isValidExpense', () => {
    it('accepts a valid expense', () => {
        expect(isValidExpense(expense)).toBe(true);
    });

    it.each(['', '   '])('rejects an empty description', description => {
        expect(isValidExpense({ ...expense, description })).toBe(false);
    });

    it.each([0, -1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1])(
        'rejects invalid minor-unit amount: %s',
        amountMinor => {
            expect(isValidExpense({ ...expense, amountMinor })).toBe(false);
        },
    );

    it('accepts the smallest positive minor-unit amount', () => {
        expect(isValidExpense({ ...expense, amountMinor: 1 })).toBe(true);
    });

    it('rejects an invalid category', () => {
        expect(isValidExpense({ ...expense, category: 'invalid' as Expense['category'] })).toBe(false);
    });

    it('rejects an invalid payment method', () => {
        expect(isValidExpense({ ...expense, paymentMethod: 'invalid' as Expense['paymentMethod'] })).toBe(false);
    });

    it('accepts an unspecified payment method', () => {
        expect(isValidExpense({ ...expense, paymentMethod: 'unspecified' })).toBe(true);
    });

    it('rejects an invalid calendar date', () => {
        expect(isValidExpense({ ...expense, date: '2026-02-30' })).toBe(false);
    });

    it('rejects a future expense date', () => {
        expect(isValidExpense({ ...expense, date: '9999-12-31' })).toBe(false);
    });
});

const expenses: Expense[] = [
    expense,
    { ...expense, id: 'expense-2', amountMinor: 25000, date: '2026-02-15' },
    { ...expense, id: 'expense-3', amountMinor: 5000, date: '2026-01-20' },
    { ...expense, id: 'expense-4', amountMinor: 10000, date: '2025-12-31' },
];

describe('filterExpensesByPeriod', () => {
    it('filters expenses by month', () => {
        expect(filterExpensesByPeriod(expenses, 'month', '2026-01-31').map(item => item.id)).toEqual([
            'expense-1',
            'expense-3',
        ]);
    });

    it('filters expenses by year', () => {
        expect(filterExpensesByPeriod(expenses, 'year', '2026-12-31').map(item => item.id)).toEqual([
            'expense-1',
            'expense-2',
            'expense-3',
        ]);
    });

    it('returns all expenses without modifying the original array', () => {
        const result = filterExpensesByPeriod(expenses, 'all');

        expect(result).toEqual(expenses);
        expect(result).not.toBe(expenses);
    });

    it('returns an empty array for a month without expenses', () => {
        expect(filterExpensesByPeriod(expenses, 'month', '2026-03-01')).toEqual([]);
    });
});

describe('filterExpensesByYear', () => {
    it('returns expenses belonging to the selected year', () => {
        expect(filterExpensesByYear(expenses, 2026)).toHaveLength(3);
        expect(filterExpensesByYear(expenses, 2025)).toHaveLength(1);
    });

    it('returns an empty array for a year without expenses', () => {
        expect(filterExpensesByYear(expenses, 2024)).toEqual([]);
    });
});

describe('getExpenseTotal', () => {
    it('returns zero for an empty expense list', () => {
        expect(getExpenseTotal([])).toBe(0);
    });

    it('calculates the total in integer minor units', () => {
        expect(getExpenseTotal(expenses)).toBe(52550);
    });

    it('preserves precision when adding small amounts', () => {
        expect(
            getExpenseTotal([
                { ...expense, amountMinor: 10 },
                { ...expense, amountMinor: 20 },
            ]),
        ).toBe(30);
    });
});

describe('sortExpenses', () => {
    it('sorts expenses by descending date', () => {
        expect(sortExpenses(expenses).map(item => item.id)).toEqual([
            'expense-2',
            'expense-3',
            'expense-1',
            'expense-4',
        ]);
    });

    it('sorts expenses on the same date by creation timestamp', () => {
        const result = sortExpenses([
            { ...expense, id: 'older', createdAt: '2026-01-10T08:00:00Z' },
            { ...expense, id: 'newer', createdAt: '2026-01-10T12:00:00Z' },
        ]);

        expect(result.map(item => item.id)).toEqual(['newer', 'older']);
    });

    it('does not mutate the original array', () => {
        const original = [...expenses];

        sortExpenses(expenses);
        expect(expenses).toEqual(original);
    });
});

describe('groupExpensesByMonth', () => {
    it('returns an empty array for an empty expense list', () => {
        expect(groupExpensesByMonth([])).toEqual([]);
    });

    it('groups expenses by month in descending chronological order', () => {
        const groups = groupExpensesByMonth(expenses);

        expect(groups.map(group => group.key)).toEqual(['2026-02', '2026-01', '2025-12']);
        expect(groups.map(group => group.label)).toEqual(['February', 'January', 'December']);
        expect(groups.map(group => group.expenses.length)).toEqual([1, 2, 1]);
    });

    it('sorts expenses within each month', () => {
        const january = groupExpensesByMonth(expenses).find(group => group.key === '2026-01');

        expect(january?.expenses.map(item => item.id)).toEqual(['expense-3', 'expense-1']);
    });

    it('keeps identical months from different years separate', () => {
        const groups = groupExpensesByMonth([expense, { ...expense, id: 'previous-year', date: '2025-01-10' }]);

        expect(groups.map(group => group.key)).toEqual(['2026-01', '2025-01']);
    });
});
