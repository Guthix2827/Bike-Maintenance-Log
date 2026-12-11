import { StyleSheet } from 'react-native';

import { AppText } from './AppText';
import { typography, colors } from '@/theme';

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
            accessible={false}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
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
        ...typography.bodySemibold,
        includeFontPadding: false,
    },

    optional: {
        fontSize: 11,
        fontWeight: '400',
        lineHeight: 20,
        includeFontPadding: false,
    },
});