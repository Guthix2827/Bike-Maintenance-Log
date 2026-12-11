import { useState } from 'react';

import {
    View,
    TextInput,
    StyleSheet,
    type TextInputProps,
    type TextStyle,
} from 'react-native';

import { isLoaded } from 'expo-font';

import { AppText } from './AppText';
import { FieldLabel } from './FieldLabel';
import { FieldFeedback } from './FieldFeedback';

import {
    getFieldAccessibilityLabel,
} from '@/utils/accessibility';

import {
    colors,
    spacing,
    typography,
    formStyles,
} from '@/theme';

import {
    getFontFamily,
    resolveFontWeight,
} from '@/theme/fonts';

import { useLocalization } from '@/localization';

type FormFieldProps = TextInputProps & {
    label: string;
    error?: string;
    hint?: string;
    required?: boolean;
    optional?: boolean;
    suffix?: string;
    currency?: boolean;
};

export function FormField({
                              label,
                              error,
                              hint,
                              required = false,
                              optional = false,
                              suffix,
                              currency = false,
                              style,
                              multiline,
                              editable = true,
                              onFocus,
                              onBlur,
                              ...props
                          }: FormFieldProps) {
    const [focused, setFocused] = useState(false);

    const { locale, direction } = useLocalization();

    const defaultStyle: TextStyle = {
        ...typography.input,
        includeFontPadding: false,
        color: colors.text,
        textAlign: direction === 'rtl' ? 'right' : 'left',
        writingDirection: direction,
    };

    const resolvedStyle = {
        ...defaultStyle,
        ...StyleSheet.flatten(style),
    };

    const weight = resolveFontWeight(
        resolvedStyle.fontWeight,
    );

    const fontFamily = getFontFamily(
        locale,
        weight,
        currency,
    );

    return (
        <View
            style={[
                formStyles.container,
                { direction },
            ]}
        >
            <FieldLabel
                label={label}
                required={required}
                optional={optional}
            />

            <View
                style={[
                    formStyles.control,
                    styles.control,

                    multiline && styles.multiline,

                    focused && formStyles.focused,

                    !!error && formStyles.invalid,

                    !editable && formStyles.disabled,
                ]}
            >
                <TextInput
                    allowFontScaling
                    {...props}
                    accessibilityLabel={
                        getFieldAccessibilityLabel(
                            props.accessibilityLabel ?? label,
                            {
                                required,
                                optional,
                                unit: suffix,
                            },
                        )
                    }
                    accessibilityHint={
                        error ??
                        props.accessibilityHint ??
                        hint
                    }
                    accessibilityState={{
                        ...props.accessibilityState,
                        disabled: !editable,
                    }}
                    editable={editable}
                    multiline={multiline}

                    placeholderTextColor={
                        colors.textMuted
                    }

                    selectionColor={colors.primary}

                    onFocus={(event) => {
                        setFocused(true);
                        onFocus?.(event);
                    }}

                    onBlur={(event) => {
                        setFocused(false);
                        onBlur?.(event);
                    }}

                    style={[
                        styles.input,

                        multiline &&
                        styles.multilineInput,

                        resolvedStyle,

                        !resolvedStyle.fontFamily &&
                        isLoaded(fontFamily)
                            ? {
                                fontFamily,
                                fontWeight: 'normal',
                            }
                            : undefined,
                    ]}
                />

                {suffix && (
                    <AppText
                        color={colors.textSecondary}
                    >
                        {suffix}
                    </AppText>
                )}
            </View>

            <FieldFeedback
                error={error}
                hint={hint}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    control: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },

    input: {
        flex: 1,
        minWidth: 0,
        padding: 0,
    },

    multiline: {
        minHeight: 96,
        alignItems: 'flex-start',
    },

    multilineInput: {
        minHeight: 70,
        textAlignVertical: 'top',
    },
});