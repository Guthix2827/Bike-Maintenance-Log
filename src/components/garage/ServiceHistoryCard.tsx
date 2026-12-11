import {
    HistoryRecordCard,
} from './HistoryRecordCard';

import {
    formatDate,
    formatKm,
    type ServiceHistoryEntry,
} from '@/types/garage';

import type {
    IconName,
} from '@/components/ui/iconRegistry';

type ServiceHistoryCardProps = {
    record: ServiceHistoryEntry;
    componentName: string;
};

export function ServiceHistoryCard({
                                       record,
                                       componentName,
                                   }: ServiceHistoryCardProps) {
    const icon: IconName =
        record.type === 'replacement'
            ? 'refresh'
            : record.type === 'maintenance'
                ? 'settings'
                : 'maintenance';

    const typeLabel =
        record.type === 'replacement'
            ? 'Replacement'
            : record.type === 'maintenance'
                ? 'Maintenance'
                : 'Repair';

    return (
        <HistoryRecordCard
            title={record.description}
            date={formatDate(record.date)}
            icon={icon}
            rows={[
                {
                    label: 'Type',
                    value: typeLabel,
                    highlighted: true,
                },
                {
                    label: 'Component',
                    value: componentName,
                },
                {
                    label: 'Total km at service',
                    value: formatKm(record.km),
                    highlighted: true,
                },
                {
                    label: 'Performed by',
                    value:
                        record.method === 'self'
                            ? 'Self'
                            : 'Repair shop',
                },
            ]}
            notes={record.notes}
        />
    );
}