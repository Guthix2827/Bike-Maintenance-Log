import {
    View,
    StyleSheet,
} from 'react-native';

import { AppText } from '@/components/ui/AppText';

import { useLocalization } from '@/localization';

import {
    typography,
    colors,
    spacing,
} from '@/theme';

type ExpenseInfoRowProps = {
    label: string;
    value: string;
    currency?: boolean;
    currencyCode?: string;
};

export function ExpenseInfoRow({
                                   label,
                                   value,
                                   currency = false,
                                   currencyCode,
                               }: ExpenseInfoRowProps) {
    const { direction, isRTL } = useLocalization();

    return (
        <View
            accessible
            accessibilityLabel={
                `${label}: ${value}${currencyCode ? ` ${currencyCode}` : ''}`
            }
            style={[styles.row, { direction }]}
        >
            <AppText
                color={colors.textStrong}
                style={styles.label}
            >
                {label}
            </AppText>

            <AppText
                currency={currency}
                style={[
                    styles.value,
                    {
                        textAlign: isRTL
                            ? 'left'
                            : 'right',
                    },
                ]}
            >
                {value}
            </AppText>
        </View>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.md,
    },

    label: {
        flex: 1,
        ...typography.bodyCompact,
        includeFontPadding: false,
    },

    value: {
        flexShrink: 1,
        maxWidth: '60%',
        ...typography.bodyCompact,
        includeFontPadding: false,
    },
});