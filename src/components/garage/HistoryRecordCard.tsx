import { View, StyleSheet } from 'react-native';

import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';
import { Divider } from '@/components/ui/Divider';

import type {
    IconName,
} from '@/components/ui/iconRegistry';

import { useLocalization } from '@/localization';

import { typography, colors, spacing, radius } from '@/theme';

type HistoryRecordRow = {
    label: string;
    value: string;
    highlighted?: boolean;
};

type HistoryRecordCardProps = {
    title: string;
    date: string;
    icon: IconName;
    rows: HistoryRecordRow[];
    notes?: string | null;
};

export function HistoryRecordCard({
                                      title,
                                      date,
                                      icon,
                                      rows,
                                      notes,
                                  }: HistoryRecordCardProps) {
    const { direction, isRTL } = useLocalization();

    return (
        <Card style={styles.card}>
            <View
                style={[
                    styles.header,
                    { direction },
                ]}
            >
                <View style={styles.icon}>
                    <AppIcon
                        name={icon}
                        size={42}
                        color={colors.primary}
                    />
                </View>

                <View style={styles.headerDetails}>
                    <AppText
                        style={styles.title}
                        accessibilityRole="header"
                    >
                        {title}
                    </AppText>

                    <AppText
                        color={colors.textSecondary}
                        style={styles.smallText}
                    >
                        {date}
                    </AppText>
                </View>
            </View>

            <Divider />

            <View style={styles.rows}>
                {rows.map((row) => (
                    <View
                        key={row.label}
                        accessible
                        accessibilityLabel={
                            `${row.label}: ${row.value}`
                        }
                        style={[
                            styles.row,
                            { direction },
                        ]}
                    >
                        <AppText
                            color={colors.textSecondary}
                            style={[
                                styles.smallText,
                                styles.rowLabel,
                            ]}
                        >
                            {row.label}
                        </AppText>

                        <AppText
                            color={
                                row.highlighted
                                    ? colors.primary
                                    : colors.text
                            }
                            style={[
                                styles.smallText,
                                styles.rowValue,
                                {
                                    textAlign: isRTL
                                        ? 'left'
                                        : 'right',
                                },
                            ]}
                        >
                            {row.value}
                        </AppText>
                    </View>
                ))}
            </View>

            {!!notes && (
                <>
                    <Divider />

                    <View style={styles.notes}>
                        <AppText
                            color={colors.textSecondary}
                            style={styles.smallText}
                        >
                            Notes
                        </AppText>

                        <AppText style={styles.smallText}>
                            {notes}
                        </AppText>
                    </View>
                </>
            )}
        </Card>
    );
}

const styles = StyleSheet.create({
    card: {
        gap: spacing.md,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },

    icon: {
        width: 60,
        height: 60,

        flexShrink: 0,

        backgroundColor: colors.primaryMuted,
        borderRadius: radius.md,

        alignItems: 'center',
        justifyContent: 'center',
    },

    headerDetails: {
        flex: 1,
        minWidth: 0,
        gap: spacing.xsPlus,
    },

    title: {
        ...typography.bodyMedium,
        includeFontPadding: false,
    },

    smallText: {
        fontSize: typography.captionCompact.fontSize,
        lineHeight: typography.captionCompact.lineHeight,
        includeFontPadding: false,
    },

    rows: {
        gap: 9,
    },

    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.md,
    },

    rowLabel: {
        flex: 1,
    },

    rowValue: {
        flexShrink: 1,
        maxWidth: '60%',
    },

    notes: {
        gap: spacing.xsPlus,
    },
});