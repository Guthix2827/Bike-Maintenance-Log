import { useState } from 'react';

import {
    View,
    TextInput,
    StyleSheet,
    useWindowDimensions,
} from 'react-native';

import { isLoaded } from 'expo-font';

import { AppText } from '@/components/ui/AppText';
import { useLocalization } from '@/localization';
import { getFontFamily } from '@/theme/fonts';
import {
    getFieldAccessibilityLabel,
} from '@/utils/accessibility';

import {
    spacing,
    typography,
    colors,
    radius,
    layout,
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
    const { fontScale } = useWindowDimensions();

    const [focused, setFocused] = useState(false);

    const fontFamily = getFontFamily(
        locale,
        '500',
    );

    return (
        <View
            style={[
                styles.field,
                { width: fontScale > 1.3 ? '100%' : width },
                focused && styles.focused,
                invalid && styles.invalid,
                !editable && styles.disabled,
            ]}
        >
            <TextInput
                allowFontScaling
                value={value}
                onChangeText={onChangeText}
                editable={editable}
                keyboardType="decimal-pad"
                accessibilityLabel={
                    getFieldAccessibilityLabel(
                        accessibilityLabel,
                        { unit },
                    )
                }
                accessibilityState={{
                    disabled: !editable,
                }}
                accessibilityHint={
                    invalid
                        ? 'Invalid value'
                        : undefined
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

        minHeight: layout.minTouchTarget,
        paddingHorizontal: spacing.smPlus,
        gap: 5,

        backgroundColor: colors.inputBackground,
        borderWidth: 1,
        borderColor: colors.inputBorder,
        borderRadius: radius.md,
    },

    input: {
        flex: 1,
        minWidth: 0,
        minHeight: layout.minTouchTarget,

        padding: 0,

        color: colors.text,
        fontSize: typography.bodyCompact.fontSize,
        lineHeight: typography.bodyCompact.lineHeight,
        fontVariant: ['tabular-nums'],

        textAlign: 'right',
        writingDirection: 'ltr',
        includeFontPadding: false,
    },

    unit: {
        fontSize: typography.captionCompact.fontSize,
        lineHeight: typography.captionCompact.lineHeight,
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