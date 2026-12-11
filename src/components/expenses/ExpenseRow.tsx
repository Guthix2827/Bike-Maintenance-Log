import {
    View,
    StyleSheet,
    Pressable,
    useWindowDimensions
} from 'react-native';

import { useRouter } from 'expo-router';

import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';

import type {
    IconName,
} from '@/components/ui/iconRegistry';

import {
    type Expense,
    type ExpenseCategory,
    formatCurrencyAmount,
} from '@/types/expense';

import {
    expenseCategoryIcons,
} from './expenseIcons';

import { formatDate } from '@/types/garage';
import { useLocalization } from '@/localization';

import {
    typography,
    colors,
    spacing,
    radius,
} from '@/theme';

const categoryIcons: Record<
    ExpenseCategory,
    IconName
> = {
    bicycle: 'bike',
    parts: 'motor',
    battery: 'battery',
    repair: 'maintenance',
    maintenance: 'settings',
    accessories: 'lock',
    other: 'more',
};

type ExpenseRowProps = {
    expense: Expense;
};

export function ExpenseRow({
                               expense,
                           }: ExpenseRowProps) {
    const router = useRouter();
    const { direction } = useLocalization();

    const amount = formatCurrencyAmount(
        expense.amountMinor,
        expense.currency,
    );

    const { fontScale } = useWindowDimensions();
    const largeText = fontScale > 1.3;

    return (
        <Pressable
            style={({ pressed }) => [
                styles.row,
                { direction },
                pressed && styles.pressed,
            ]}
            onPress={() =>
                router.push({
                    pathname: '/expenses/[id]',
                    params: {
                        id: expense.id,
                    },
                })
            }
            accessibilityRole="button"
            accessibilityLabel={
                `${expense.description}, ` +
                `${amount}, ${expense.currency}, ` +
                `${formatDate(expense.date)}`
            }
            accessibilityHint="Opens expense details"
        >
            <View style={styles.iconContainer}>
                <AppIcon
                    name={expenseCategoryIcons[expense.category]}
                    size={30}
                    color={colors.primary}
                />
            </View>

            <View style={styles.details}>
                <AppText
                    style={styles.description}
                    numberOfLines={largeText ? undefined : 2}
                >
                    {expense.description}
                </AppText>

                <AppText
                    color={colors.textSecondary}
                    style={styles.date}
                >
                    {formatDate(expense.date)}
                </AppText>
            </View>

            <AppText
                currency
                style={styles.amount}
            >
                {amount}
            </AppText>

            <AppIcon
                name="chevronForward"
                size="sm"
                color={colors.textSecondary}
            />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',

        gap: spacing.smPlus,
        paddingVertical: spacing.mdPlus,
        minHeight: 72,
    },

    iconContainer: {
        width: 44,
        height: 44,
        flexShrink: 0,

        borderRadius: radius.md,
        backgroundColor: colors.primaryMuted,

        alignItems: 'center',
        justifyContent: 'center',
    },

    details: {
        flex: 1,
        minWidth: 0,
        gap: spacing.xsPlus,
    },

    description: {
        ...typography.bodySmallMedium,
        includeFontPadding: false,
    },

    date: {
        fontSize: 12,
        lineHeight: 16,
        includeFontPadding: false,
    },

    amount: {
        ...typography.bodySmallMedium,
        fontVariant: ['tabular-nums'],
        includeFontPadding: false,
        flexShrink: 1,
        maxWidth: '40%',
    },

    pressed: {
        opacity: 0.7,
    },
});