
import {
    formatCurrencyAmount,
} from '@/types/expense';

import type {
    AnnualExpenseReport,
} from '@/types/annualExpenseReport';

function escapeHtml(value: string): string {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatTransactionDate(
    value: string,
): string {
    const date = new Date(
        `${value}T00:00:00`,
    );

    return date.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
    });
}

const REPORT_STYLES = `
    @page {
        size: 186mm 241mm;
        margin: 0;
    }

    * {
        box-sizing: border-box;
    }

    html,
    body {
        margin: 0;
        padding: 0;
        background: #ffffff;
        color: #0f172a;
        font-family: Arial, Helvetica, sans-serif;
        font-size: 10pt;
        line-height: 1.4;
    }

    h1,
    h2,
    h3,
    p {
        margin: 0;
    }

    .report-header {
        padding-bottom: 12pt;
        margin-bottom: 12pt;
        border-bottom: 1px solid #94a3b8;
        break-inside: avoid;
        page-break-inside: avoid;
    }

    .report-summary {
        display: table;
        width: 100%;
        table-layout: fixed;
    }

    .summary-total {
        display: table-cell;
        width: 40%;
        vertical-align: middle;
        padding-right: 12pt;
    }

    .summary-period {
        display: table-cell;
        width: 60%;
        vertical-align: middle;
    }

    .summary-label {
        font-size: 9pt;
        font-weight: 500;
        color: #475569;
        margin-bottom: 3pt;
    }

    .total-value {
        font-size: 23pt;
        font-weight: 700;
        line-height: 1.2;
        font-variant-numeric: tabular-nums;
        overflow-wrap: anywhere;
    }

    .period-value {
        font-size: 10pt;
        margin-bottom: 3pt;
    }

    .currency-value {
        font-size: 9pt;
        color: #475569;
    }

    .section-title {
        font-size: 13pt;
        font-weight: 700;
        margin-bottom: 10pt;
        break-after: avoid;
        page-break-after: avoid;
    }

    .month-group {
        margin-bottom: 10pt;
    }

    .transaction-table {
        width: 100%;
        border-collapse: collapse;
        table-layout: fixed;
        font-size: 10pt;
    }

    .transaction-table thead {
        display: table-header-group;
    }

    .transaction-table tr {
        break-inside: avoid;
        page-break-inside: avoid;
    }

    .month-heading {
        text-align: left;
        font-size: 11pt;
        font-weight: 600;
        color: #334155;
        padding: 0 0 5pt;
    }

    .column-heading {
        background: #f1f5f9;
        color: #334155;
        font-size: 9pt;
        font-weight: 600;
        text-align: left;
        padding: 5pt 6pt;
    }

    .transaction-table td {
        padding: 5pt 6pt;
        border-bottom: 1px solid #e2e8f0;
        vertical-align: top;
    }

    .date-column {
        width: 17%;
    }

    .description-column {
        width: 58%;
    }

    .amount-column {
        width: 25%;
    }

    .transaction-date {
        color: #475569;
        white-space: nowrap;
    }

    .transaction-description {
        overflow-wrap: anywhere;
        white-space: pre-wrap;
    }

    .transaction-amount {
        text-align: right;
        font-variant-numeric: tabular-nums;
        overflow-wrap: anywhere;
    }

    .amount-heading {
        text-align: right;
    }

    .empty-state {
        padding: 12pt 0;
        color: #64748b;
        font-size: 10pt;
    }
`;

export function renderAnnualExpenseReport(
    report: AnnualExpenseReport,
): string {
    const total = escapeHtml(
        formatCurrencyAmount(
            report.totalAmountMinor,
            report.currency,
        ),
    );

    const period = escapeHtml(
        `01 January ${report.year} - ` +
        `31 December ${report.year}`,
    );

    const currency = escapeHtml(
        report.currency,
    );

    const transactionGroups = report.groups
        .map((group) => {
            const monthHeading = escapeHtml(
                `${group.label} ${report.year}`,
            );

            const rows = group.expenses
                .map((expense) => {
                    const date = escapeHtml(
                        formatTransactionDate(
                            expense.date,
                        ),
                    );

                    const description = escapeHtml(
                        expense.description,
                    );

                    const amount = escapeHtml(
                        formatCurrencyAmount(
                            expense.amountMinor,
                            expense.currency,
                        ),
                    );

                    return `
                        <tr>
                            <td class="transaction-date">
                                ${date}
                            </td>
                            <td class="transaction-description">${description}</td>
                            <td class="transaction-amount">
                                ${amount}
                            </td>
                        </tr>
                    `;
                })
                .join('');

            return `
                <section class="month-group">
                    <table class="transaction-table">
                        <colgroup>
                            <col class="date-column">
                            <col class="description-column">
                            <col class="amount-column">
                        </colgroup>

                        <thead>
                            <tr>
                                <th
                                    colspan="3"
                                    class="month-heading"
                                >
                                    ${monthHeading}
                                </th>
                            </tr>

                            <tr>
                                <th class="column-heading">
                                    Date
                                </th>

                                <th class="column-heading">
                                    Description
                                </th>

                                <th class="column-heading amount-heading">
                                    Amount
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            ${rows}
                        </tbody>
                    </table>
                </section>
            `;
        })
        .join('');

    const transactionHistory =
        report.groups.length > 0
            ? transactionGroups
            : `
                <p class="empty-state">
                    No expenses recorded for this period.
                </p>
            `;

    return `
        <!DOCTYPE html>
        <html lang="en">
            <head>
                <meta charset="UTF-8">

                <meta
                    name="viewport"
                    content="width=device-width, initial-scale=1.0"
                >

                <title>Annual Expense Report</title>

                <style>
                    ${REPORT_STYLES}
                </style>
            </head>

            <body>
                <header class="report-header">
                    <div class="report-summary">
                        <div class="summary-total">
                            <p class="summary-label">
                                Total expenses
                            </p>

                            <p class="total-value">
                                ${total}
                            </p>
                        </div>

                        <div class="summary-period">
                            <p class="summary-label">
                                Reporting period
                            </p>

                            <p class="period-value">
                                ${period}
                            </p>

                            <p class="currency-value">
                                Currency: ${currency}
                            </p>
                        </div>
                    </div>
                </header>

                <main>
                    <h2 class="section-title">
                        Transaction history
                    </h2>

                    ${transactionHistory}
                </main>
            </body>
        </html>
    `;
}
