import {
    View,
    StyleSheet,
} from 'react-native';

import { AppText } from '@/components/ui/AppText';

import { useLocalization } from '@/localization';

import {
    colors,
    spacing,
} from '@/theme';

type ExpenseInfoRowProps = {
    label: string;
    value: string;
    currency?: boolean;
};

export function ExpenseInfoRow({
                                   label,
                                   value,
                                   currency = false,
                               }: ExpenseInfoRowProps) {
    const { direction, isRTL } = useLocalization();

    return (
        <View style={[styles.row, { direction }]}>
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
        fontSize: 14,
        lineHeight: 20,
        fontWeight: '400',
        includeFontPadding: false,
    },

    value: {
        flexShrink: 1,
        maxWidth: '60%',
        fontSize: 14,
        lineHeight: 20,
        fontWeight: '400',
        includeFontPadding: false,
    },
});