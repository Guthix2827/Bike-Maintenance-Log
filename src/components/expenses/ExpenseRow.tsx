import {
    View,
    StyleSheet,
    Pressable,
} from 'react-native';

import { useRouter } from 'expo-router';

import {
    Bike,
    Cog,
    BatteryCharging,
    Wrench,
    Settings,
    Lock,
    Ellipsis,
    ChevronRight,
} from 'lucide-react-native';

import { AppText } from '@/components/ui/AppText';

import {
    type Expense,
    type ExpenseCategory,
    getExpenseCategoryLabel,
    formatMoney,
} from '@/types/expense';

import { formatDate } from '@/types/garage';

import {
    colors,
    spacing,
    radius,
} from '@/theme';

const categoryIcons = {
    bicycle: Bike,
    parts: Cog,
    battery: BatteryCharging,
    repair: Wrench,
    maintenance: Settings,
    accessories: Lock,
    other: Ellipsis,
} satisfies Record<ExpenseCategory, typeof Bike>;

type ExpenseRowProps = {
    expense: Expense;
};

export function ExpenseRow({
                               expense,
                           }: ExpenseRowProps) {
    const router = useRouter();

    const Icon = categoryIcons[expense.category];

    return (
        <Pressable
            style={({ pressed }) => [
                styles.row,
                pressed && styles.pressed,
            ]}
            onPress={() =>
                router.push({
                    pathname: '/expenses/[id]',
                    params: { id: expense.id },
                })
            }
            accessibilityRole="button"
            accessibilityLabel={
                `${expense.description}, ${formatMoney(expense.amountMinor,expense.currency)}`
            }
        >
            <View style={styles.iconContainer}>
                <Icon
                    size={20}
                    color={colors.primary}
                />
            </View>

            <View style={styles.details}>
                <AppText
                    variant="label"
                    numberOfLines={2}
                >
                    {expense.description}
                </AppText>

                <AppText
                    variant="caption"
                    color={colors.textSecondary}
                >
                    {getExpenseCategoryLabel(expense.category)}
                    {' · '}
                    {formatDate(expense.date)}
                </AppText>
            </View>

            <AppText
                variant="label"
                style={styles.amount}
            >
                {formatMoney(expense.amountMinor,expense.currency)}
            </AppText>

            <ChevronRight
                size={16}
                color={colors.textMuted}
            />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.xs,
        minHeight: 64,
    },

    iconContainer: {
        width: 38,
        height: 38,
        borderRadius: radius.md,
        backgroundColor: colors.surfaceElevated,
        alignItems: 'center',
        justifyContent: 'center',
    },

    details: {
        flex: 1,
        gap: spacing.xs,
    },

    amount: {
        fontVariant: ['tabular-nums'],
        flexShrink: 0,
    },

    pressed: {
        backgroundColor: colors.surfaceHighlight,
        borderRadius: radius.sm,
    },
});