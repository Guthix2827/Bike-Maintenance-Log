import { Fragment } from 'react';

import {
    View,
    StyleSheet,
} from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';
import { Card } from '@/components/ui/Card';
import { Divider } from '@/components/ui/Divider';
import { SectionHeader } from '@/components/ui/SectionHeader';

import type {
    IconName,
} from '@/components/ui/iconRegistry';

import {
    getCurrencyConfig,
} from '@/config/currency';

import type {
    MaintenanceComponentId,
} from '@/config/maintenance';

import type {
    CurrencyCode,
} from '@/constants/currencies';

import type {
    MaintenanceSettings,
} from '@/types/settings';

import {
    MAINTENANCE_COMPONENT_FIELDS,
} from '@/types/maintenanceForm';

import {
    typography,
    colors,
    spacing,
    radius,
} from '@/theme';

type SummaryStepProps = {
    currency: CurrencyCode;
    maintenance: MaintenanceSettings;
};

const componentIcons: Record<
    MaintenanceComponentId,
    IconName
> = {
    'front-brakes': 'brake',
    'rear-brakes': 'brake',
    'front-wheel': 'wheel',
    'rear-wheel': 'wheel',
    motor: 'motor',
};

export function SummaryStep({
                                currency,
                                maintenance,
                            }: SummaryStepProps) {
    const config = getCurrencyConfig(currency);

    return (
        <>
            {/* Confirmation heading */}

            <View style={styles.hero}>
                <View style={styles.heroIcon}>
                    <AppIcon
                        name="check"
                        size={42}
                        color={colors.primary}
                    />
                </View>

                <View style={styles.heading}>
                    <AppText
                        accessibilityRole="header"
                        color={colors.textStrong}
                        style={styles.title}
                    >
                        Ready to go!
                    </AppText>

                    <AppText
                        color={colors.textSecondary}
                        style={styles.description}
                    >
                        Review your preferences before
                        completing setup.
                    </AppText>
                </View>
            </View>

            {/* Currency preferences */}

            <View style={styles.section}>
                <SectionHeader
                    title="Currency preferences"
                />

                <Card style={styles.currencyCard}>
                    <View
                        accessible
                        accessibilityLabel={
                            `Selected currency: ${config.name}, ${config.code}`
                        }
                        style={styles.currencyRow}
                    >
                        <View style={styles.currencyIcon}>
                            <AppIcon
                                name="coins"
                                size={34}
                                color={colors.primary}
                            />
                        </View>

                        <View style={styles.currencyDetails}>
                            <AppText
                                color={colors.textSecondary}
                                style={styles.currencyLabel}
                            >
                                Selected currency
                            </AppText>

                            <AppText
                                style={styles.currencyName}
                            >
                                {config.name}
                            </AppText>
                        </View>

                        <View style={styles.currencyValue}>
                            <AppText
                                color={colors.primary}
                                style={styles.currencyCode}
                            >
                                {config.code}
                            </AppText>

                            <AppText
                                currency
                                color={colors.primary}
                                style={styles.currencySymbol}
                            >
                                ({config.symbol})
                            </AppText>
                        </View>
                    </View>

                    <Divider />

                    <View style={styles.currencyNotice}>
                        <AppIcon
                            name="lock"
                            size={18}
                            color={colors.warningTextStrong}
                        />

                        <AppText
                            color={colors.warningTextStrong}
                            style={styles.currencyNoticeText}
                        >
                            Cannot be changed after setup.
                        </AppText>
                    </View>
                </Card>
            </View>

            {/* Maintenance intervals */}

            <View style={styles.section}>
                <SectionHeader
                    title="Maintenance intervals"
                />

                <Card style={styles.intervalsCard}>
                    {MAINTENANCE_COMPONENT_FIELDS.map(
                        ({ id, label }, index) => (
                            <Fragment key={id}>
                                {index > 0 && <Divider />}
                                <View
                                    accessible
                                    accessibilityLabel={
                                        `${label}: ${
                                            maintenance.reminderIntervals[id]
                                                .toLocaleString('en-US')
                                        } kilometers`
                                    }
                                    style={styles.summaryRow}
                                >
                                    <View style={styles.summaryIcon}>
                                        <AppIcon
                                            name={componentIcons[id]}
                                            size={24}
                                            color={colors.primary}
                                        />
                                    </View>

                                    <AppText style={styles.summaryLabel}>
                                        {label}
                                    </AppText>

                                    <View style={styles.summaryValue}>
                                        <AppText style={styles.value}>
                                            {maintenance
                                                .reminderIntervals[id]
                                                .toLocaleString('en-US')}
                                        </AppText>

                                        <AppText
                                            color={colors.textSecondary}
                                            style={styles.unit}
                                        >
                                            km
                                        </AppText>
                                    </View>
                                </View>
                            </Fragment>
                        ),
                    )}

                    <Divider />

                    {/* Warning threshold */}

                    <View
                        accessible
                        accessibilityLabel={
                            `Warning threshold: ${maintenance.warningPercent}%`
                        }
                        style={styles.summaryRow}
                    >
                        <View
                            style={[
                                styles.summaryIcon,
                                styles.warningIcon,
                            ]}
                        >
                            <AppIcon
                                name="error"
                                size={24}
                                color={colors.warningText}
                            />
                        </View>

                        <AppText style={styles.summaryLabel}>
                            Warning threshold
                        </AppText>

                        <AppText
                            color={colors.warningText}
                            style={styles.value}
                        >
                            {maintenance.warningPercent}%
                        </AppText>
                    </View>
                </Card>
            </View>

            {/* Setup information */}

            <View style={styles.notice}>
                <AppIcon
                    name="info"
                    size={24}
                    color={colors.textSecondary}
                />

                <AppText
                    color={colors.textSecondary}
                    style={styles.noticeText}
                >
                    You can configure your bicycle and
                    its components in the Garage after
                    setup. Maintenance intervals can be
                    adjusted later in Settings.
                </AppText>
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    hero: {
        alignItems: 'center',
        paddingTop: spacing.xs,
        paddingBottom: spacing.xsPlus,
        gap: spacing.lg,
    },

    heroIcon: {
        width: 68,
        height: 68,
        borderRadius: radius.full,
        backgroundColor: colors.primaryTrack,
        alignItems: 'center',
        justifyContent: 'center',
    },

    heading: {
        alignItems: 'center',
        gap: spacing.sm,
    },

    title: {
        fontSize: 25,
        lineHeight: 34,
        fontWeight: '700',
        letterSpacing: -0.7,
        textAlign: 'center',
        includeFontPadding: false,
    },

    description: {
        fontSize: typography.bodySmall.fontSize,
        lineHeight: typography.bodySmall.lineHeight,
        textAlign: 'center',
        includeFontPadding: false,
    },

    section: {
        gap: spacing.md,
    },

    currencyCard: {
        gap: spacing.mdPlus,
    },

    currencyRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },

    currencyIcon: {
        width: 52,
        height: 52,
        flexShrink: 0,
        borderRadius: radius.md,
        backgroundColor: colors.primaryMuted,
        alignItems: 'center',
        justifyContent: 'center',
    },

    currencyDetails: {
        flex: 1,
        minWidth: 0,
        gap: 5,
    },

    currencyLabel: {
        fontSize: typography.captionCompact.fontSize,
        lineHeight: typography.captionCompact.lineHeight,
        includeFontPadding: false,
    },

    currencyName: {
        ...typography.cardTitle,
        includeFontPadding: false,
    },

    currencyValue: {
        flexDirection: 'row',
        alignItems: 'center',
        flexShrink: 1,
        flexWrap: 'wrap',
        justifyContent: 'flex-end',
        gap: spacing.xs,
        direction: 'ltr',
    },

    currencyCode: {
        fontSize: 18,
        lineHeight: 24,
        fontWeight: '600',
        includeFontPadding: false,
    },

    currencySymbol: {
        fontSize: 18,
        lineHeight: 24,
        fontWeight: '400',
        includeFontPadding: false,
    },

    currencyNotice: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },

    currencyNoticeText: {
        flex: 1,
        fontSize: 11,
        lineHeight: 17,
        includeFontPadding: false,
    },

    intervalsCard: {
        paddingVertical: spacing.xxs,
        gap: 0,
    },

    summaryRow: {
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 48,
        paddingVertical: spacing.smPlus,
        gap: spacing.smPlus,
    },

    summaryIcon: {
        width: 36,
        height: 36,
        flexShrink: 0,
        borderRadius: radius.md,
        backgroundColor: colors.primaryMuted,
        alignItems: 'center',
        justifyContent: 'center',
    },

    summaryLabel: {
        flex: 1,
        ...typography.bodyCompact,
        includeFontPadding: false,
    },

    summaryValue: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: spacing.xs,
        direction: 'ltr',
    },

    value: {
        ...typography.bodyMedium,
        includeFontPadding: false,
    },

    unit: {
        ...typography.captionCompact,
        includeFontPadding: false,
    },

    warningIcon: {
        backgroundColor: colors.warningMuted,
    },

    notice: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: spacing.smPlus,
    },

    noticeText: {
        flex: 1,
        fontSize: typography.captionCompact.fontSize,
        lineHeight: typography.captionCompact.lineHeight,
        includeFontPadding: false,
    },
});