import { useState } from 'react';

import {
    View,
    TextInput,
    StyleSheet,
} from 'react-native';

import { isLoaded } from 'expo-font';

import { AppText } from '@/components/ui/AppText';
import { useLocalization } from '@/localization';
import { getFontFamily } from '@/theme/fonts';

import {
    colors,
    radius,
} from '@/theme';

type NumericUnitFieldProps = {
    value: string;
    onChangeText: (value: string) => void;
    unit: string;
    accessibilityLabel: string;
    width?: number;
    editable?: boolean;
    invalid?: boolean;
};

export function NumericUnitField({
                                     value,
                                     onChangeText,
                                     unit,
                                     accessibilityLabel,
                                     width = 106,
                                     editable = true,
                                     invalid = false,
                                 }: NumericUnitFieldProps) {
    const { locale } = useLocalization();

    const [focused, setFocused] = useState(false);

    const fontFamily = getFontFamily(
        locale,
        '500',
    );

    return (
        <View
            style={[
                styles.field,
                { width },
                focused && styles.focused,
                invalid && styles.invalid,
                !editable && styles.disabled,
            ]}
        >
            <TextInput
                value={value}
                onChangeText={onChangeText}
                editable={editable}
                keyboardType="decimal-pad"
                accessibilityLabel={
                    accessibilityLabel
                }
                selectionColor={colors.primary}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                style={[
                    styles.input,
                    isLoaded(fontFamily)
                        ? {
                            fontFamily,
                            fontWeight: 'normal',
                        }
                        : {
                            fontWeight: '500',
                        },
                ]}
            />

            <AppText
                color={colors.textSecondary}
                style={styles.unit}
            >
                {unit}
            </AppText>
        </View>
    );
}

const styles = StyleSheet.create({
    field: {
        flexDirection: 'row',
        direction: 'ltr',
        alignItems: 'center',
        flexShrink: 0,

        minHeight: 44,
        paddingHorizontal: 10,
        gap: 5,

        backgroundColor: colors.inputBackground,
        borderWidth: 1,
        borderColor: colors.inputBorder,
        borderRadius: radius.md,
    },

    input: {
        flex: 1,
        minWidth: 0,
        minHeight: 42,

        padding: 0,

        color: colors.text,
        fontSize: 14,
        lineHeight: 20,
        fontVariant: ['tabular-nums'],

        textAlign: 'right',
        writingDirection: 'ltr',
        includeFontPadding: false,
    },

    unit: {
        fontSize: 12,
        lineHeight: 18,
        includeFontPadding: false,
    },

    focused: {
        backgroundColor: colors.primaryMuted,
        borderColor: colors.primary,
    },

    invalid: {
        borderColor: colors.danger,
    },

    disabled: {
        opacity: 0.6,
    },
});