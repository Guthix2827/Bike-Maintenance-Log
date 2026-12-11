import { useState } from 'react';

import {
    View,
    TextInput,
    StyleSheet,
} from 'react-native';

import {
    getFieldAccessibilityLabel,
} from '@/utils/accessibility';

import { isLoaded } from 'expo-font';

import { AppText } from '@/components/ui/AppText';
import { FieldLabel } from '@/components/ui/FieldLabel';

import { useLocalization } from '@/localization';
import { getFontFamily } from '@/theme/fonts';

import {
    typography,
    colors,
    spacing,
    radius,
} from '@/theme';

type CurrencyAmountFieldProps = {
    label: string;
    value: string;
    onChangeText: (value: string) => void;

    currencySymbol: string;
    currencyCode: string;
    decimalPlaces: number;

    required?: boolean;
    editable?: boolean;
    maxLength?: number;
};

export function CurrencyAmountField({
                               label,
                               value,
                               onChangeText,
                               currencySymbol,
                               currencyCode,
                               decimalPlaces,
                               required = false,
                               editable = true,
                               maxLength = 14,
                           }: CurrencyAmountFieldProps) {
    const { locale } = useLocalization();

    const [focused, setFocused] = useState(false);

    const fontFamily = getFontFamily(
        locale,
        '700',
        true,
    );

    return (
        <View style={styles.container}>
            <FieldLabel
                label={label}
                required={required}
            />

            <View
                style={[
                    styles.field,
                    focused && styles.focused,
                    !editable && styles.disabled,
                ]}
            >
                <AppText
                    currency
                    color={colors.primary}
                    style={styles.symbol}
                >
                    {currencySymbol}
                </AppText>

                <TextInput
                    allowFontScaling
                    value={value}
                    onChangeText={onChangeText}
                    editable={editable}
                    maxLength={maxLength}
                    keyboardType={
                        decimalPlaces === 0
                            ? 'number-pad'
                            : 'decimal-pad'
                    }
                    placeholder={
                        (0).toFixed(decimalPlaces)
                    }
                    placeholderTextColor={colors.textMuted}
                    selectionColor={colors.primary}
                    accessibilityLabel={
                        getFieldAccessibilityLabel(
                            label,
                            {
                                required,
                                unit: currencyCode,
                            },
                        )
                    }
                    accessibilityState={{
                        disabled: !editable,
                    }}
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
                                fontWeight: '700',
                            },
                    ]}
                />

                <AppText
                    color={colors.textSecondary}
                    style={styles.currencyCode}
                >
                    {currencyCode}
                </AppText>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: spacing.sm,
    },

    field: {
        flexDirection: 'row',
        direction: 'ltr',
        alignItems: 'center',

        minHeight: 76,
        paddingHorizontal: spacing.mdPlus,
        gap: spacing.smPlus,

        backgroundColor: colors.inputBackground,
        borderWidth: 1,
        borderColor: colors.inputBorder,
        borderRadius: radius.md,
    },

    focused: {
        backgroundColor: colors.primaryMuted,
        borderColor: colors.primary,
    },

    symbol: {
        fontSize: 30,
        lineHeight: 40,
        fontWeight: '700',
        includeFontPadding: false,
        writingDirection: 'ltr',
    },

    input: {
        flex: 1,
        minWidth: 0,
        minHeight: 74,

        padding: 0,

        color: colors.primary,
        fontSize: 32,
        lineHeight: 42,
        fontVariant: ['tabular-nums'],

        textAlign: 'left',
        writingDirection: 'ltr',
        includeFontPadding: false,
    },

    currencyCode: {
        ...typography.captionCompact,
        includeFontPadding: false,
        writingDirection: 'ltr',
    },

    disabled: {
        opacity: 0.6,
    },
});