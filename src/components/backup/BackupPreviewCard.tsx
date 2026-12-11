import {
    View,
    StyleSheet,
} from 'react-native';

import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';
import { Divider } from '@/components/ui/Divider';
import { SectionHeader } from '@/components/ui/SectionHeader';

import { useLocalization } from '@/localization';

import {
    getCurrencyConfig,
} from '@/config/currency';

import type {
    BackupPreview,
} from '@/backup/types/backup';

import {
    colors,
    typography,
    spacing,
} from '@/theme';

type BackupPreviewCardProps = {
    preview: BackupPreview;
};

type PreviewRowProps = {
    label: string;
    value: string;
    currency?: boolean;
};

function PreviewRow({
                        label,
                        value,
                        currency = false,
                    }: PreviewRowProps) {
    const { direction } = useLocalization();

    return (
        <View
            style={[
                styles.row,
                { direction },
            ]}
        >
            <AppText
                color={colors.textSecondary}
                style={styles.rowLabel}
            >
                {label}
            </AppText>

            <AppText
                currency={currency}
                style={styles.rowValue}
            >
                {value}
            </AppText>
        </View>
    );
}

export function BackupPreviewCard({
                                      preview,
                                  }: BackupPreviewCardProps) {
    const { direction, locale } =
        useLocalization();

    const currency =
        getCurrencyConfig(preview.currency);

    const numberFormatter =
        new Intl.NumberFormat(locale, {
            maximumFractionDigits: 3,
        });

    const createdAt =
        new Date(preview.createdAt)
            .toLocaleString(locale, {
                dateStyle: 'medium',
                timeStyle: 'short',
            });

    const fileSize =
        preview.fileSizeBytes >= 1024 * 1024
            ? `${numberFormatter.format(
                preview.fileSizeBytes / (1024 * 1024),
            )} MB`
            : `${numberFormatter.format(
                preview.fileSizeBytes / 1024,
            )} KB`;

    return (
        <View style={styles.container}>
            {/* Backup file */}

            <Card style={styles.card}>
                <View
                    style={[
                        styles.fileHeader,
                        { direction },
                    ]}
                >
                    <AppIcon
                        name="document"
                        size={32}
                        color={colors.primary}
                    />

                    <View style={styles.fileDetails}>
                        <AppText style={styles.title}>
                            Valid backup
                        </AppText>

                        <AppText
                            color={colors.textSecondary}
                            style={styles.caption}
                        >
                            {preview.filename}
                        </AppText>
                    </View>

                    <AppIcon
                        name="checkCircle"
                        size={24}
                        color={colors.primary}
                    />
                </View>

                <Divider />

                <PreviewRow
                    label="Created"
                    value={createdAt}
                />

                <PreviewRow
                    label="File size"
                    value={fileSize}
                />

                <PreviewRow
                    label="Backup format"
                    value={`V${preview.formatVersion}`}
                />

                <PreviewRow
                    label="Application version"
                    value={preview.appVersion}
                />
            </Card>

            {/* Bicycle and currency */}

            <View style={styles.section}>
                <SectionHeader title="Bicycle" />

                <Card style={styles.card}>
                    {preview.bicycleName !== null ? (
                        <>
                            <PreviewRow
                                label="Name"
                                value={preview.bicycleName}
                            />

                            <PreviewRow
                                label="Total mileage"
                                value={
                                    `${numberFormatter.format(
                                        (preview.bicycleMileageM ?? 0) / 1000,
                                    )} km`
                                }
                            />
                        </>
                    ) : (
                        <AppText
                            color={colors.textSecondary}
                            style={styles.caption}
                        >
                            This backup does not contain
                            a bicycle.
                        </AppText>
                    )}

                    <Divider />

                    <PreviewRow
                        label="Currency"
                        value={
                            `${currency.code} (${currency.symbol})`
                        }
                        currency
                    />
                </Card>
            </View>

            {/* Record counts */}

            <View style={styles.section}>
                <SectionHeader title="Backup contents" />

                <Card style={styles.card}>
                    <PreviewRow
                        label="Components"
                        value={numberFormatter.format(
                            preview.counts.components,
                        )}
                    />

                    <Divider />

                    <PreviewRow
                        label="Replacement records"
                        value={numberFormatter.format(
                            preview.counts.replacementRecords,
                        )}
                    />

                    <Divider />

                    <PreviewRow
                        label="Service records"
                        value={numberFormatter.format(
                            preview.counts.serviceRecords,
                        )}
                    />

                    <Divider />

                    <PreviewRow
                        label="Expenses"
                        value={numberFormatter.format(
                            preview.counts.expenses,
                        )}
                    />
                </Card>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: spacing.lg,
    },

    section: {
        gap: spacing.md,
    },

    card: {
        gap: spacing.md,
    },

    fileHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },

    fileDetails: {
        flex: 1,
        minWidth: 0,
        gap: spacing.xsPlus,
    },

    title: {
        ...typography.bodyMedium,
        includeFontPadding: false,
    },

    caption: {
        ...typography.captionCompact,
        includeFontPadding: false,
    },

    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },

    rowLabel: {
        ...typography.bodySmall,
        flex: 1,
        includeFontPadding: false,
    },

    rowValue: {
        ...typography.bodyMedium,
        flex: 1,
        textAlign: 'auto',
        includeFontPadding: false,
    },
});