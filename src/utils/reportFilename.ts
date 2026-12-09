export function createAnnualExpenseReportFilename(
    date: Date = new Date(),
): string {
    if (!Number.isFinite(date.getTime())) {
        throw new RangeError(
            'Invalid report generation date.',
        );
    }

    const pad = (value: number): string =>
        String(value).padStart(2, '0');

    const year = String(
        date.getFullYear(),
    ).padStart(4, '0');

    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDate());

    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());
    const seconds = pad(date.getSeconds());

    const dateStamp =
        `${year}-${month}-${day}`;

    const timeStamp =
        `${hours}-${minutes}-${seconds}`;

    return (
        `bike-maintenance-expenses-` +
        `${dateStamp}_${timeStamp}.pdf`
    );
}
