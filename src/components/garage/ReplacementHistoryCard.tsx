import { useLocalization } from '@/localization';
import { HistoryRecordCard } from './HistoryRecordCard';
import { formatDate, formatKm, getComponentKm, type ReplacementRecord } from '@/types/garage';

type ReplacementHistoryCardProps = { record: ReplacementRecord };

export function ReplacementHistoryCard({ record }: ReplacementHistoryCardProps) {
    const { t, locale } = useLocalization();
    const distanceInService = getComponentKm(record.previousComponent, record.replacedAtKm);

    return (
        <HistoryRecordCard
            title={t('dynamic.replacement', { name: t(`components.${record.componentId}`) })}
            date={formatDate(record.replacedAt, locale)}
            icon="refresh"
            rows={[
                {
                    label: t('dynamic.previousInstallation'),
                    value: formatDate(record.previousComponent.installedAt, locale),
                },
                { label: t('dynamic.distanceTravelled'), value: formatKm(distanceInService), highlighted: true },
                { label: t('dynamic.replacedAt'), value: formatKm(record.replacedAtKm), highlighted: true },
                {
                    label: t('dynamic.performedBy'),
                    value: record.method === 'self' ? t('dynamic.selfInstalled') : t('dynamic.shop'),
                },
            ]}
            notes={record.notes}
        />
    );
}
