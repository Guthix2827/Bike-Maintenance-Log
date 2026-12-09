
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

import {
    Check,
    ChevronLeft,
    ChevronRight,
    FileDown,
    FileText,
    ShieldCheck,
} from 'lucide-react-native';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppButton } from '@/components/ui/AppButton';

import { useExpenses } from '@/context/ExpenseContext';
import { useSettings } from '@/context/SettingsContext';

import {
    createAnnualExpenseReport,
} from '@/types/annualExpenseReport';

import {
    formatMoney,
} from '@/types/expense';

import {
    exportAnnualExpenseReport,
} from '@/reports/services/annualExpenseReportService';

import {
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
            <View style={styles.header}>
                <AppText variant="h1">
                    Reports
                </AppText>

                <AppText color={colors.textSecondary}>
                    Generate and export your financial records.
                </AppText>
            </View>

            <Card style={styles.reportCard}>
                <View style={styles.reportHeader}>
                    <View style={styles.reportIcon}>
                        <FileText
                            size={24}
                            color={colors.primary}
                        />
                    </View>

                    <View style={styles.flex}>
                        <AppText variant="h3">
                            Annual expense report
                        </AppText>

                        <AppText
                            variant="caption"
                            color={colors.textSecondary}
                        >
                            PDF document
                        </AppText>
                    </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.yearSelector}>
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Previous reporting year"
                        accessibilityState={{
                            disabled: !canSelectPreviousYear,
                        }}
                        disabled={!canSelectPreviousYear}
                        onPress={selectPreviousYear}
                        style={({ pressed }) => [
                            styles.yearButton,
                            (
                                pressed ||
                                !canSelectPreviousYear
                            ) && styles.inactive,
                        ]}
                    >
                        <ChevronLeft
                            size={24}
                            color={colors.textSecondary}
                        />
                    </Pressable>

                    <AppText variant="h2">
                        {selectedYear}
                    </AppText>

                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Next reporting year"
                        accessibilityState={{
                            disabled: !canSelectNextYear,
                        }}
                        disabled={!canSelectNextYear}
                        onPress={selectNextYear}
                        style={({ pressed }) => [
                            styles.yearButton,
                            (
                                pressed ||
                                !canSelectNextYear
                            ) && styles.inactive,
                        ]}
                    >
                        <ChevronRight
                            size={24}
                            color={colors.textSecondary}
                        />
                    </Pressable>
                </View>

                {report ? (
                    <View style={styles.summary}>
                        <AppText
                            color={colors.textSecondary}
                        >
                            Total annual expenses
                        </AppText>

                        <AppText
                            variant="display"
                            color={colors.primary}
                            style={styles.totalAmount}
                        >
                            {formatMoney(
                                report.totalAmountMinor,
                                report.currency,
                            )}
                        </AppText>

                        <AppText
                            variant="caption"
                            color={colors.textSecondary}
                        >
                            {report.transactionCount}{' '}
                            {report.transactionCount === 1
                                ? 'transaction'
                                : 'transactions'}
                        </AppText>
                    </View>
                ) : (
                    <View style={styles.summary}>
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

                <View style={styles.divider} />

                <View style={styles.contents}>
                    <AppText variant="label">
                        Report contents
                    </AppText>

                    {REPORT_CONTENTS.map((item) => (
                        <View
                            key={item}
                            style={styles.contentRow}
                        >
                            <Check
                                size={18}
                                color={colors.primary}
                            />

                            <AppText style={styles.flex}>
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
                                : 'Save PDF'
                    }
                    icon={FileDown}
                    disabled={!canGenerate}
                    onPress={handleGenerateReport}
                />
            </Card>

            <View style={styles.privacyNotice}>
                <ShieldCheck
                    size={20}
                    color={colors.textSecondary}
                />

                <AppText
                    variant="caption"
                    color={colors.textSecondary}
                    style={styles.flex}
                >
                    Reports are generated on your device.
                    No internet connection is required.
                </AppText>
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    header: {
        gap: spacing.xs,
    },

    flex: {
        flex: 1,
    },

    reportCard: {
        gap: spacing.lg,
    },

    reportHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },

    reportIcon: {
        width: 44,
        height: 44,

        borderRadius: radius.md,
        backgroundColor: colors.primaryMuted,

        alignItems: 'center',
        justifyContent: 'center',
    },

    divider: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: colors.divider,
    },

    yearSelector: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    yearButton: {
        width: 48,
        height: 48,

        alignItems: 'center',
        justifyContent: 'center',

        borderRadius: radius.md,
    },

    inactive: {
        opacity: 0.35,
    },

    summary: {
        alignItems: 'center',
        gap: spacing.xs,
        paddingVertical: spacing.sm,
    },

    totalAmount: {
        textAlign: 'center',
        fontVariant: ['tabular-nums'],
    },

    contents: {
        gap: spacing.md,
    },

    contentRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },

    centeredText: {
        textAlign: 'center',
    },

    privacyNotice: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: spacing.sm,
    },
});
