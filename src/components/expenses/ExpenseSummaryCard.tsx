import {
    View,
    StyleSheet,
    Pressable,
} from 'react-native';

import {
    CalendarDays,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react-native';

import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';

import { formatMoney } from '@/types/expense';

import {
    colors,
    spacing,
    radius,
} from '@/theme';

type ExpenseSummaryCardProps = {
    year: number;
    totalAmountMinor: number;
    transactionCount: number;
    onYearChange: (year: number) => void;
};

export function ExpenseSummaryCard({
                                       year,
                                       totalAmountMinor,
                                       transactionCount,
                                       onYearChange,
                                   }: ExpenseSummaryCardProps) {
    const currentYear = new Date().getFullYear();

    const canGoForward = year < currentYear;

    return (
        <Card style={styles.card}>
            <View style={styles.yearNavigation}>
                <Pressable
                    style={({ pressed }) => [
                        styles.navigationButton,
                        pressed && styles.pressed,
                    ]}
                    onPress={() => onYearChange(year - 1)}
                    accessibilityRole="button"
                    accessibilityLabel="Previous year"
                >
                    <ChevronLeft
                        size={22}
                        color={colors.text}
                    />
                </Pressable>

                <View style={styles.yearLabel}>
                    <CalendarDays
                        size={20}
                        color={colors.textSecondary}
                    />

                    <AppText variant="h2">
                        {year}
                    </AppText>
                </View>

                <Pressable
                    style={({ pressed }) => [
                        styles.navigationButton,
                        !canGoForward && styles.disabled,
                        pressed && styles.pressed,
                    ]}
                    disabled={!canGoForward}
                    onPress={() => onYearChange(year + 1)}
                    accessibilityRole="button"
                    accessibilityLabel="Next year"
                >
                    <ChevronRight
                        size={22}
                        color={colors.text}
                    />
                </Pressable>
            </View>

            <View style={styles.divider} />

            <View style={styles.summary}>
                <AppText color={colors.textSecondary}>
                    Total annual expenses
                </AppText>

                <AppText
                    variant="display"
                    color={colors.primary}
                    style={styles.amount}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                >
                    {formatMoney(totalAmountMinor)}
                </AppText>

                <AppText
                    variant="caption"
                    color={colors.textSecondary}
                >
                    {transactionCount}{' '}
                    {transactionCount === 1
                        ? 'transaction'
                        : 'transactions'}
                </AppText>
            </View>
        </Card>
    );
}

const styles = StyleSheet.create({
    card: {
        gap: spacing.lg,
    },

    yearNavigation: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    navigationButton: {
        width: 48,
        height: 48,
        borderRadius: radius.md,
        backgroundColor: colors.surfaceElevated,
        alignItems: 'center',
        justifyContent: 'center',
    },

    yearLabel: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },

    divider: {
        height: 1,
        backgroundColor: colors.divider,
    },

    summary: {
        alignItems: 'center',
        gap: spacing.sm,
        paddingVertical: spacing.md,
    },

    amount: {
        fontSize: 36,
        lineHeight: 44,
        fontVariant: ['tabular-nums'],
        textAlign: 'center',
        width: '100%',
    },

    disabled: {
        opacity: 0.25,
    },

    pressed: {
        opacity: 0.7,
    },
});