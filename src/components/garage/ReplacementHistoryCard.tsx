import {
    HistoryRecordCard,
} from './HistoryRecordCard';

import {
    formatDate,
    formatKm,
    getComponentKm,
    type ReplacementRecord,
} from '@/types/garage';

type ReplacementHistoryCardProps = {
    record: ReplacementRecord;
};

export function ReplacementHistoryCard({
                                           record,
                                       }: ReplacementHistoryCardProps) {
    const distanceInService = getComponentKm(
        record.previousComponent,
        record.replacedAtKm,
    );

    return (
        <HistoryRecordCard
            title={
                `${record.previousComponent.name} replacement`
            }
            date={formatDate(record.replacedAt)}
            icon="refresh"
            rows={[
                {
                    label: 'Previous installation',
                    value: formatDate(
                        record.previousComponent.installedAt,
                    ),
                },
                {
                    label: 'Distance travelled',
                    value: formatKm(distanceInService),
                    highlighted: true,
                },
                {
                    label: 'Replaced at',
                    value: formatKm(record.replacedAtKm),
                    highlighted: true,
                },
                {
                    label: 'Performed by',
                    value:
                        record.method === 'self'
                            ? 'Self-installed'
                            : 'Repair shop',
                },
            ]}
            notes={record.notes}
        />
    );
}