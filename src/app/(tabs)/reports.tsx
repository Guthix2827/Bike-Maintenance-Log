import {
    useMemo,
    useRef,
    useState,
} from 'react';

import {
    Alert,
    Pressable,
    StyleSheet,
    View,
} from 'react-native';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppButton } from '@/components/ui/AppButton';
import { AppIcon } from '@/components/ui/AppIcon';
import { Divider } from '@/components/ui/Divider';

import {
    ReportingYearSelector,
} from '@/components/ui/ReportingYearSelector';

import {
    CurrencyAmountSummary,
} from '@/components/ui/CurrencyAmountSummary';

import { useExpenses } from '@/context/ExpenseContext';
import { useSettings } from '@/context/SettingsContext';

import {
    createAnnualExpenseReport,
} from '@/types/annualExpenseReport';

import {
    formatCurrencyAmount,
} from '@/types/expense';

import {
    exportAnnualExpenseReport,
} from '@/reports/services/annualExpenseReportService';

import {
    typography,
    colors,
    spacing,
    radius,
} from '@/theme';

const REPORT_CONTENTS = [
    'Annual expense total',
    'Complete transaction history',
] as const;

export default function ReportsScreen() {
    const { expenses, isSaving } = useExpenses();
    const { settings } = useSettings();

    const currentYear = new Date().getFullYear();

    const [selectedYear, setSelectedYear] =
        useState(currentYear);

    const [isGenerating, setIsGenerating] =
        useState(false);

    const generatingRef = useRef(false);

    const report = useMemo(() => {
        try {
            return createAnnualExpenseReport(
                expenses,
                selectedYear,
                settings.currency,
            );
        } catch (error) {
            console.error(
                'Failed to export annual expense report:',
                error instanceof Error
                    ? error.stack
                    : error,
            );

            return null;
        }
    }, [
        expenses,
        selectedYear,
        settings.currency,
    ]);

    const canSelectPreviousYear =
        selectedYear > 1000 &&
        !isGenerating;

    const canSelectNextYear =
        selectedYear < currentYear &&
        !isGenerating;

    const canGenerate =
        report !== null &&
        report.transactionCount > 0 &&
        !isGenerating &&
        !isSaving;

    function selectPreviousYear(): void {
        if (
            !canSelectPreviousYear ||
            generatingRef.current
        ) {
            return;
        }

        setSelectedYear(
            (year) => Math.max(1000, year - 1),
        );
    }

    function selectNextYear(): void {
        if (
            !canSelectNextYear ||
            generatingRef.current
        ) {
            return;
        }

        setSelectedYear(
            (year) => Math.min(currentYear, year + 1),
        );
    }

    async function handleGenerateReport(): Promise<void> {
        if (
            !report ||
            !canGenerate ||
            generatingRef.current
        ) {
            return;
        }

        generatingRef.current = true;
        setIsGenerating(true);

        try {
            const result =
                await exportAnnualExpenseReport(
                    report,
                );

            if (result === 'saved') {
                Alert.alert(
                    'Report saved',
                    'Your annual expense report has been saved successfully.',
                );
            }
        } catch (error) {
            console.error(
                'Failed to export annual expense report:',
                error,
            );

            Alert.alert(
                'Unable to generate report',
                'The expense report could not be exported. Please try again.',
            );
        } finally {
            generatingRef.current = false;
            setIsGenerating(false);
        }
    }

    return (
        <Screen>
            <Card style={styles.reportCard}>
                <View style={styles.reportHeader}>
                    <View style={styles.reportIcon}>
                        <AppIcon
                            name="pdf"
                            size={48}
                            color={colors.primary}
                        />
                    </View>

                    <View style={styles.reportDetails}>
                        <AppText
                            accessibilityRole="header"
                            style={styles.reportTitle}
                        >
                            Annual expense report
                        </AppText>

                        <AppText
                            color={colors.textSecondary}
                            style={styles.reportSubtitle}
                        >
                            PDF document
                        </AppText>
                    </View>
                </View>

                <Divider />

                <ReportingYearSelector
                    year={selectedYear}
                    canSelectPreviousYear={
                        canSelectPreviousYear
                    }
                    canSelectNextYear={
                        canSelectNextYear
                    }
                    onPreviousYear={selectPreviousYear}
                    onNextYear={selectNextYear}
                />

                <Divider />

                {report ? (
                    <CurrencyAmountSummary
                        label="Total annual expenses"
                        currencyCode={report.currency}
                        amount={formatCurrencyAmount(
                            report.totalAmountMinor,
                            report.currency,
                        )}
                    />
                ) : (
                    <View style={styles.unavailable}>
                        <AppIcon
                            name="warning"
                            size={32}
                            color={colors.danger}
                        />

                        <AppText color={colors.danger}>
                            Report unavailable
                        </AppText>

                        <AppText
                            variant="caption"
                            color={colors.textSecondary}
                            style={styles.centeredText}
                        >
                            The expense records could not
                            be prepared for reporting.
                        </AppText>
                    </View>
                )}

                <Divider />

                <View style={styles.contents}>
                    <AppText
                        accessibilityRole="header"
                        style={styles.contentsTitle}
                    >
                        Report contents
                    </AppText>

                    {REPORT_CONTENTS.map((item) => (
                        <View
                            key={item}
                            style={styles.contentRow}
                        >
                            <AppIcon
                                name="checkCircle"
                                size={22}
                                color={colors.primary}
                            />

                            <AppText style={styles.contentText}>
                                {item}
                            </AppText>
                        </View>
                    ))}
                </View>

                {report?.transactionCount === 0 && (
                    <AppText
                        variant="caption"
                        color={colors.textSecondary}
                        style={styles.centeredText}
                    >
                        No expenses recorded for this year.
                    </AppText>
                )}

                <AppButton
                    title={
                        isGenerating
                            ? 'Saving report...'
                            : isSaving
                                ? 'Updating expenses...'
                                : 'Save as PDF'
                    }
                    icon="download"
                    segmented
                    loading={isGenerating}
                    disabled={!canGenerate}
                    onPress={handleGenerateReport}
                />
            </Card>

            <View style={styles.privacyNotice}>
                <AppIcon
                    name="shield"
                    size={24}
                    color={colors.textSecondary}
                />

                <AppText
                    color={colors.textSecondary}
                    style={styles.privacyText}
                >
                    Reports are generated on your device.
                    {'\n'}
                    No internet connection is required.
                </AppText>
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    reportCard: {
        gap: spacing.mdPlus,
    },

    reportHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },

    reportIcon: {
        width: 60,
        height: 60,
        flexShrink: 0,

        borderRadius: radius.md,
        backgroundColor: colors.primaryMuted,

        alignItems: 'center',
        justifyContent: 'center',
    },

    reportDetails: {
        flex: 1,
        minWidth: 0,
        gap: spacing.xsPlus,
    },

    reportTitle: {
        fontSize: 16,
        lineHeight: 22,
        fontWeight: '500',
        includeFontPadding: false,
    },

    reportSubtitle: {
        fontSize: typography.captionCompact.fontSize,
        lineHeight: typography.captionCompact.lineHeight,
        includeFontPadding: false,
    },

    contents: {
        gap: spacing.md,
        paddingTop: spacing.xxs,
        paddingBottom: spacing.xs,
    },

    contentsTitle: {
        ...typography.bodyMedium,
        includeFontPadding: false,
    },

    contentRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.smPlus,
    },

    contentText: {
        flex: 1,
        fontSize: 13,
        lineHeight: 19,
        includeFontPadding: false,
    },

    unavailable: {
        alignItems: 'center',
        gap: spacing.sm,
        paddingVertical: spacing.md,
    },

    centeredText: {
        textAlign: 'center',
    },

    privacyNotice: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: spacing.smPlus,
        paddingHorizontal: spacing.sm,
    },

    privacyText: {
        flex: 1,
        fontSize: typography.captionCompact.fontSize,
        lineHeight: typography.captionCompact.lineHeight,
        includeFontPadding: false,
    },
});
