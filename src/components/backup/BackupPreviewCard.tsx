import { useLocalization as useUiLocalization, useLocalization } from '@/localization';
import { View, StyleSheet } from 'react-native';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';
import { Divider } from '@/components/ui/Divider';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { getCurrencyConfig } from '@/config/currency';
import type { BackupPreview } from '@/backup/types/backup';
import { colors, typography, spacing } from '@/theme';

type BackupPreviewCardProps = { preview: BackupPreview };

type PreviewRowProps = { label: string; value: string; currency?: boolean };

function PreviewRow({ label, value, currency = false }: PreviewRowProps) {
    const { direction } = useLocalization();

    return (
        <View style={[styles.row, { direction }]}>
            <AppText color={colors.textSecondary} style={styles.rowLabel}>
                {label}
            </AppText>
            <AppText currency={currency} style={styles.rowValue}>
                {value}
            </AppText>
        </View>
    );
}

export function BackupPreviewCard({ preview }: BackupPreviewCardProps) {
    const { t: localize } = useUiLocalization();
    const { direction, locale } = useLocalization();
    const currency = getCurrencyConfig(preview.currency);
    const numberFormatter = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 });
    const createdAt = new Date(preview.createdAt).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' });
    const fileSize =
        preview.fileSizeBytes >= 1024 * 1024
            ? `${numberFormatter.format(preview.fileSizeBytes / (1024 * 1024))} MB`
            : `${numberFormatter.format(preview.fileSizeBytes / 1024)} KB`;

    return (
        <View style={styles.container}>
            {/* Backup file */}
            <Card style={styles.card}>
                <View style={[styles.fileHeader, { direction }]}>
                    <AppIcon name="document" size={32} color={colors.primary} />
                    <View style={styles.fileDetails}>
                        <AppText style={styles.title}>{localize('ui.valid_backup')}</AppText>
                        <AppText color={colors.textSecondary} style={styles.caption}>
                            {preview.filename}
                        </AppText>
                    </View>
                    <AppIcon name="checkCircle" size={24} color={colors.primary} />
                </View>
                <Divider />
                <PreviewRow label={localize('ui.created')} value={createdAt} />
                <PreviewRow label={localize('ui.file_size')} value={fileSize} />
                <PreviewRow label={localize('ui.backup_format')} value={`V${preview.formatVersion}`} />
                <PreviewRow label={localize('ui.application_version')} value={preview.appVersion} />
            </Card>
            {/* Bicycle and currency */}
            <View style={styles.section}>
                <SectionHeader title={localize('ui.bicycle')} />
                <Card style={styles.card}>
                    {preview.bicycleName !== null ? (
                        <>
                            <PreviewRow label={localize('ui.name')} value={preview.bicycleName} />
                            <PreviewRow
                                label={localize('ui.total_mileage')}
                                value={`${numberFormatter.format((preview.bicycleMileageM ?? 0) / 1000)} km`}
                            />
                        </>
                    ) : (
                        <AppText color={colors.textSecondary} style={styles.caption}>
                            {localize('remaining.this_backup_does_not_contain_a_bicycle')}
                        </AppText>
                    )}
                    <Divider />
                    <PreviewRow
                        label={localize('ui.currency')}
                        value={`${currency.code} (${currency.symbol})`}
                        currency
                    />
                </Card>
            </View>
            {/* Record counts */}
            <View style={styles.section}>
                <SectionHeader title={localize('ui.backup_contents')} />
                <Card style={styles.card}>
                    <PreviewRow
                        label={localize('ui.components')}
                        value={numberFormatter.format(preview.counts.components)}
                    />
                    <Divider />
                    <PreviewRow
                        label={localize('ui.replacement_records')}
                        value={numberFormatter.format(preview.counts.replacementRecords)}
                    />
                    <Divider />
                    <PreviewRow
                        label={localize('ui.service_records')}
                        value={numberFormatter.format(preview.counts.serviceRecords)}
                    />
                    <Divider />
                    <PreviewRow
                        label={localize('ui.expenses')}
                        value={numberFormatter.format(preview.counts.expenses)}
                    />
                </Card>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { gap: spacing.lg },
    section: { gap: spacing.md },
    card: { gap: spacing.md },
    fileHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    fileDetails: { flex: 1, minWidth: 0, gap: spacing.xsPlus },
    title: { ...typography.bodyMedium, includeFontPadding: false },
    caption: { ...typography.captionCompact, includeFontPadding: false },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    rowLabel: { ...typography.bodySmall, flex: 1, includeFontPadding: false },
    rowValue: { ...typography.bodyMedium, flex: 1, textAlign: 'auto', includeFontPadding: false },
});
