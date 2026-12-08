import {
    View,
    TextInput,
    StyleSheet,
    type TextInputProps,
} from 'react-native';

import { AppText } from './AppText';
import { colors, spacing, radius, typography } from '@/theme';

type FormFieldProps = TextInputProps & {
    label: string;
    error?: string;
    hint?: string;
};

export function FormField({
                              label,
                              error,
                              hint,
                              style,
                              multiline,
                              ...props
                          }: FormFieldProps) {
    return (
        <View style={styles.container}>
            <AppText variant="label">
                {label}
            </AppText>

            <TextInput
                {...props}
                accessibilityLabel={label}
                multiline={multiline}
                placeholderTextColor={colors.textMuted}
                selectionColor={colors.primary}
                style={[
                    styles.input,
                    multiline && styles.multiline,
                    error ? styles.invalid : undefined,
                    style,
                ]}
            />

            {error ? (
                <AppText
                    variant="caption"
                    color={colors.danger}
                >
                    {error}
                </AppText>
            ) : hint ? (
                <AppText
                    variant="caption"
                    color={colors.textSecondary}
                >
                    {hint}
                </AppText>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: spacing.sm,
    },

    input: {
        ...typography.body,
        color: colors.text,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.md,
        minHeight: 52,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
    },

    multiline: {
        minHeight: 100,
        textAlignVertical: 'top',
    },

    invalid: {
        borderColor: colors.danger,
    },
});