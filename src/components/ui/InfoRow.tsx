import {
    View,
    StyleSheet,
} from 'react-native';

import { AppText } from './AppText';

import {
    colors,
    spacing,
} from '@/theme';

import { useLocalization } from '@/localization';
import { Divider } from '@/components/ui/Divider';

type InfoRowProps = {
    label: string;
    value: string;
    valueColor?: string;
    currency?: boolean;
    divider?: boolean;
};

export function InfoRow({
                            label,
                            value,
                            valueColor = colors.text,
                            currency = false,
                            divider = false,
                        }: InfoRowProps) {
    const { direction, isRTL } = useLocalization();

    return (
        <View
            style={[
                styles.container,
                { direction },
                divider && styles.divider,
            ]}
        >
            <View style={styles.row}>
                <AppText
                    color={colors.textSecondary}
                    style={styles.label}
                >
                    {label}
                </AppText>

                <AppText
                    color={valueColor}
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
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingVertical: spacing.sm,
    },

    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.md,
        minHeight: 24,
    },

    label: {
        flex: 1,
    },

    value: {
        flexShrink: 1,
        maxWidth: '60%',
        fontWeight: '500',
    },

    divider: {
        borderBottomWidth:
        StyleSheet.hairlineWidth,

        borderBottomColor: colors.divider,
    },
});