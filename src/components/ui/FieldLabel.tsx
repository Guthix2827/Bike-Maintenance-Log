import { StyleSheet } from 'react-native';

import { AppText } from './AppText';
import { colors } from '@/theme';

type FieldLabelProps = {
    label: string;
    required?: boolean;
    optional?: boolean;
};

export function FieldLabel({
                               label,
                               required = false,
                               optional = false,
                           }: FieldLabelProps) {
    return (
        <AppText
            color={colors.text}
            style={styles.label}
        >
            {label}

            {required ? (
                <AppText
                    color={colors.danger}
                    style={styles.label}
                >
                    {' *'}
                </AppText>
            ) : optional ? (
                <AppText
                    color={colors.textSecondary}
                    style={styles.optional}
                >
                    {' (optional)'}
                </AppText>
            ) : null}
        </AppText>
    );
}

const styles = StyleSheet.create({
    label: {
        fontSize: 14,
        fontWeight: '600',
        lineHeight: 20,
        includeFontPadding: false,
    },

    optional: {
        fontSize: 11,
        fontWeight: '400',
        lineHeight: 20,
        includeFontPadding: false,
    },
});