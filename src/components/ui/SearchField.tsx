import { useState } from 'react';

import {
    View,
    TextInput,
    StyleSheet,
} from 'react-native';

import { isLoaded } from 'expo-font';

import { AppIcon } from './AppIcon';
import { IconButton } from './IconButton';
import { FieldLabel } from './FieldLabel';

import { useLocalization } from '@/localization';
import { getFontFamily } from '@/theme/fonts';

import {
    layout,
    typography,
    colors,
    spacing,
    radius,
} from '@/theme';

type SearchFieldProps = {
    label: string;
    value: string;
    onChangeText: (value: string) => void;
    placeholder?: string;
};

export function SearchField({
                                label,
                                value,
                                onChangeText,
                                placeholder,
                            }: SearchFieldProps) {
    const { locale, direction, isRTL } =
        useLocalization();

    const [focused, setFocused] = useState(false);

    const fontFamily = getFontFamily(
        locale,
        '400',
    );

    return (
        <View style={styles.container}>
            <FieldLabel label={label} />

            <View
                style={[
                    styles.field,
                    { direction },
                    focused && styles.focused,
                ]}
            >
                <AppIcon
                    name="search"
                    size={22}
                    color={colors.textSecondary}
                />

                <TextInput
                    allowFontScaling
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor={
                        colors.textSecondary
                    }
                    accessibilityLabel={label}
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="search"
                    selectionColor={colors.primary}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    style={[
                        styles.input,
                        {
                            textAlign: isRTL
                                ? 'right'
                                : 'left',
                            writingDirection: direction,
                        },
                        isLoaded(fontFamily) && {
                            fontFamily,
                            fontWeight: 'normal',
                        },
                    ]}
                />

                {value.length > 0 && (
                    <IconButton
                        icon="close"
                        iconSize={20}
                        accessibilityLabel="Clear search"
                        onPress={() => onChangeText('')}
                        style={styles.clearButton}
                    />
                )}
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
        alignItems: 'center',
        minHeight: layout.searchFieldHeight,

        paddingStart: spacing.md,
        paddingEnd: spacing.xxs,
        gap: spacing.sm,

        backgroundColor: colors.inputBackground,
        borderWidth: 1,
        borderColor: colors.inputBorder,
        borderRadius: radius.md,
    },

    focused: {
        backgroundColor: colors.primaryMuted,
        borderColor: colors.primary,
    },

    input: {
        flex: 1,
        minWidth: 0,
        minHeight: layout.inputHeight,

        paddingVertical: 0,
        paddingHorizontal: 0,

        color: colors.text,
        fontSize: typography.bodyCompact.fontSize,
        lineHeight: typography.bodyCompact.lineHeight,
        includeFontPadding: false,
    },

    clearButton: {
        minWidth: layout.minTouchTarget,
        minHeight: layout.minTouchTarget,
    },
});