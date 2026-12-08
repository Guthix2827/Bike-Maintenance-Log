import { View, StyleSheet } from 'react-native';

import { AppText } from './AppText';
import { colors, spacing } from '@/theme';

type InfoRowProps = {
    label: string;
    value: string;
};

export function InfoRow({
                            label,
                            value,
                        }: InfoRowProps) {
    return (
        <View style={styles.row}>
            <AppText
                color={colors.textSecondary}
                style={styles.label}
            >
                {label}
            </AppText>

            <AppText
                variant="label"
                style={styles.value}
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
        minHeight: 32,
    },

    label: {
        flex: 1,
    },

    value: {
        flexShrink: 1,
        textAlign: 'right',
    },
});