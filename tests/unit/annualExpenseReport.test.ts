import { describe, expect, it } from 'vitest';
import { createAnnualExpenseReport } from '@/types/annualExpenseReport';
import type { Expense } from '@/types/expense';
import type { CurrencyCode } from '@/constants/currencies';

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

describe('createAnnualExpenseReport', () => {
    it('creates an empty annual report', () => {
        expect(createAnnualExpenseReport([], 2026, 'ILS', 'en')).toEqual({
            year: 2026,
            currency: 'ILS',
            locale: 'en',
            totalAmountMinor: 0,
            transactionCount: 0,
            groups: [],
        });
    });

    it('calculates the annual total and transaction count', () => {
        const report = createAnnualExpenseReport(
            [
                expense,
                { ...expense, id: 'expense-2', amountMinor: 25000, date: '2026-02-01' },
                { ...expense, id: 'expense-3', amountMinor: 5000, date: '2026-01-20' },
            ],
            2026,
            'ILS',
            'en',
        );

        expect(report.totalAmountMinor).toBe(42550);
        expect(report.transactionCount).toBe(3);
        expect(report.groups).toHaveLength(2);
    });

    it('excludes expenses from other years', () => {
        const report = createAnnualExpenseReport(
            [expense, { ...expense, id: 'previous-year', date: '2025-12-31' }],
            2026,
            'ILS',
            'en',
        );

        expect(report.transactionCount).toBe(1);
        expect(report.totalAmountMinor).toBe(12550);
    });

    it('groups transactions by month', () => {
        const report = createAnnualExpenseReport(
            [expense, { ...expense, id: 'expense-2', date: '2026-02-01' }],
            2026,
            'ILS',
            'en',
        );

        expect(report.groups.map(group => group.key)).toEqual(['2026-02', '2026-01']);
    });

    it('preserves the selected locale', () => {
        expect(createAnnualExpenseReport([expense], 2026, 'ILS', 'he').locale).toBe('he');
    });

    it.each([2025, 2026.5, NaN, Infinity])('rejects invalid reporting year: %s', year => {
        expect(() => createAnnualExpenseReport([], year, 'ILS', 'en')).toThrow(RangeError);
    });

    it('rejects a future reporting year', () => {
        const futureYear = new Date().getFullYear() + 1;

        expect(() => createAnnualExpenseReport([], futureYear, 'ILS', 'en')).toThrow(RangeError);
    });

    it('rejects an unsupported reporting currency', () => {
        expect(() => createAnnualExpenseReport([], 2026, 'INVALID' as CurrencyCode, 'en')).toThrow(
            'Invalid reporting currency.',
        );
    });

    it('rejects an expense with a different currency', () => {
        expect(() => createAnnualExpenseReport([{ ...expense, currency: 'USD' }], 2026, 'ILS', 'en')).toThrow(
            'Expense currency does not match reporting currency.',
        );
    });

    it('rejects an invalid expense record', () => {
        expect(() => createAnnualExpenseReport([{ ...expense, amountMinor: -1 }], 2026, 'ILS', 'en')).toThrow(
            'Invalid expense record: expense-1',
        );
    });

    it('accepts the maximum safe integer total', () => {
        const report = createAnnualExpenseReport(
            [{ ...expense, amountMinor: Number.MAX_SAFE_INTEGER }],
            2026,
            'ILS',
            'en',
        );

        expect(report.totalAmountMinor).toBe(Number.MAX_SAFE_INTEGER);
    });

    it('rejects annual totals exceeding the safe integer range', () => {
        expect(() =>
            createAnnualExpenseReport(
                [
                    { ...expense, amountMinor: Number.MAX_SAFE_INTEGER },
                    { ...expense, id: 'expense-2', amountMinor: 1 },
                ],
                2026,
                'ILS',
                'en',
            ),
        ).toThrow('Annual expense total exceeds the supported range.');
    });
});
