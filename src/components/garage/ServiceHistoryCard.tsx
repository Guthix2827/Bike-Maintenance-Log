import { useLocalization } from '@/localization';
import { HistoryRecordCard } from './HistoryRecordCard';
import { formatDate, formatKm, type ServiceHistoryEntry } from '@/types/garage';
import type { IconName } from '@/components/ui/iconRegistry';

type ServiceHistoryCardProps = { record: ServiceHistoryEntry; componentName: string };

export function ServiceHistoryCard({ record, componentName }: ServiceHistoryCardProps) {
    const { t, locale } = useLocalization();
    const icon: IconName =
        record.type === 'replacement' ? 'refresh' : record.type === 'maintenance' ? 'settings' : 'maintenance';
    const typeLabel = record.type === 'replacement' ? t('dynamic.replacementType') : t(`dynamic.${record.type}`);

    return (
        <HistoryRecordCard
            title={record.type === 'replacement' ? t('dynamic.replaced', { name: componentName }) : record.description}
            date={formatDate(record.date, t, locale)}
            icon={icon}
            rows={[
                { label: t('dynamic.type'), value: typeLabel, highlighted: true },
                { label: t('dynamic.component'), value: componentName },
                { label: t('dynamic.totalService'), value: formatKm(record.km, t, locale), highlighted: true },
                {
                    label: t('dynamic.performedBy'),
                    value: record.method === 'self' ? t('dynamic.self') : t('dynamic.shop'),
                },
            ]}
            notes={record.notes}
        />
    );
}
