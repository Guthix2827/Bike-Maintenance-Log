import {
    View,
    StyleSheet,
} from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';

import { useLocalization } from '@/localization';

import {
    typography,
    colors,
    spacing,
    radius,
} from '@/theme';

type CurrencyAmountSummaryProps = {
    label: string;
    amount: string;
    currencyCode?: string;
};

export function CurrencyAmountSummary({
                                          label,
                                          amount,
                                          currencyCode,
                                      }: CurrencyAmountSummaryProps) {
    const { direction } = useLocalization();

    return (
        <View
            accessible
            accessibilityLabel={
                `${label}: ${amount}${currencyCode ? ` ${currencyCode}` : ''}`
            }
            style={[styles.container, { direction }]}
        >
            <View style={styles.iconContainer}>
                <AppIcon
                    name="calculator"
                    size={42}
                    color={colors.primary}
                />
            </View>

            <View style={styles.details}>
                <AppText
                    color={colors.textSecondary}
                    style={styles.label}
                >
                    {label}
                </AppText>

                <AppText
                    currency
                    color={colors.primary}
                    style={styles.amount}
                >
                    {amount}
                </AppText>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.mdPlus,
        paddingVertical: spacing.xs,
    },

    iconContainer: {
        width: 64,
        height: 64,
        flexShrink: 0,

        backgroundColor: colors.primaryMuted,
        borderRadius: radius.lg,

        alignItems: 'center',
        justifyContent: 'center',
    },

    details: {
        flex: 1,
        minWidth: 0,
        gap: spacing.xs,
    },

    label: {
        fontSize: typography.captionCompact.fontSize,
        lineHeight: typography.captionCompact.lineHeight,
        includeFontPadding: false,
    },

    amount: {
        fontSize: 30,
        lineHeight: 38,
        fontWeight: '700',
        fontVariant: ['tabular-nums'],
        includeFontPadding: false,
        writingDirection: 'ltr',
    },
});