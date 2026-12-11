import { useState } from 'react';

import {
    View,
    Pressable,
    StyleSheet,
    Platform,
} from 'react-native';

import DateTimePicker, {
    DateTimePickerAndroid,
} from '@react-native-community/datetimepicker';

import {
    getFieldAccessibilityLabel,
} from '@/utils/accessibility';

import { AppText } from './AppText';
import { AppIcon } from './AppIcon';
import { FieldLabel } from './FieldLabel';
import { FieldFeedback } from './FieldFeedback';

import {
    typography,
    colors,
    spacing,
    radius,
    layout,
    formStyles,
} from '@/theme';

import { useLocalization } from '@/localization';

type DateFieldProps = {
    label: string;
    value: string;
    onChange: (value: string) => void;

    minimumDate?: Date;
    maximumDate?: Date;

    clearable?: boolean;
    hint?: string;
    error?: string;

    required?: boolean;
    optional?: boolean;
    disabled?: boolean;
};

function toLocalDateString(date: Date): string {
    const year = date.getFullYear();

    const month = String(
        date.getMonth() + 1,
    ).padStart(2, '0');

    const day = String(
        date.getDate(),
    ).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function parseLocalDate(value: string): Date {
    if (!value) {
        return new Date();
    }

    const date = new Date(`${value}T00:00:00`);

    return Number.isFinite(date.getTime())
        ? date
        : new Date();
}

export function DateField({
                              label,
                              value,
                              onChange,
                              minimumDate,
                              maximumDate,
                              clearable = false,
                              hint,
                              error,
                              required = false,
                              optional = false,
                              disabled = false,
                          }: DateFieldProps) {
    const [showPicker, setShowPicker] =
        useState(false);

    const { locale, direction } =
        useLocalization();

    const selectedDate = parseLocalDate(value);

    const displayValue = value
        ? selectedDate.toLocaleDateString(
            locale === 'he' ? 'he-IL' : 'en-GB',
            {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
            },
        )
        : 'Select date';

    const openPicker = () => {
        if (disabled) {
            return;
        }

        if (Platform.OS === 'android') {
            DateTimePickerAndroid.open({
                value: selectedDate,
                mode: 'date',
                display: 'spinner',
                minimumDate,
                maximumDate,

                onChange: (event, date) => {
                    if (
                        event.type === 'set' &&
                        date
                    ) {
                        onChange(
                            toLocalDateString(date),
                        );
                    }
                },
            });

            return;
        }

        setShowPicker((previous) => !previous);
    };

    const clearDisabled = disabled || !value;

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

            <View style={styles.row}>
                <Pressable
                    disabled={disabled}
                    onPress={openPicker}
                    accessibilityRole="button"
                    accessibilityLabel={
                        getFieldAccessibilityLabel(
                            label,
                            {
                                required,
                                optional,
                            },
                        )
                    }
                    accessibilityValue={{
                        text: displayValue,
                    }}
                    accessibilityHint={error ?? hint}
                    accessibilityState={{
                        disabled,
                        expanded: showPicker,
                    }}
                    style={({ pressed }) => [
                        formStyles.control,
                        styles.dateButton,

                        (pressed || showPicker) &&
                        formStyles.focused,

                        !!error && formStyles.invalid,

                        disabled &&
                        formStyles.disabled,
                    ]}
                >
                    <AppIcon
                        name="calendar"
                        size={22}
                        color={colors.primary}
                    />

                    <AppText
                        style={styles.value}
                        color={
                            value
                                ? colors.text
                                : colors.textMuted
                        }
                    >
                        {displayValue}
                    </AppText>
                </Pressable>

                {clearable && (
                    <Pressable
                        disabled={clearDisabled}
                        onPress={() => {
                            setShowPicker(false);
                            onChange('');
                        }}
                        accessibilityRole="button"
                        accessibilityLabel={
                            `Clear ${label}`
                        }
                        accessibilityState={{
                            disabled: clearDisabled,
                        }}
                        style={({ pressed }) => [
                            styles.clearButton,

                            pressed &&
                            formStyles.focused,

                            clearDisabled &&
                            formStyles.disabled,
                        ]}
                    >
                        <AppIcon
                            name="close"
                            size={22}
                            color={colors.textSecondary}
                        />
                    </Pressable>
                )}
            </View>

            {Platform.OS === 'ios' &&
                showPicker &&
                !disabled && (
                    <View style={styles.iosPicker}>
                        <DateTimePicker
                            value={selectedDate}
                            mode="date"
                            display="inline"
                            themeVariant="light"
                            minimumDate={minimumDate}
                            maximumDate={maximumDate}
                            onChange={(_, date) => {
                                if (date) {
                                    onChange(
                                        toLocalDateString(
                                            date,
                                        ),
                                    );
                                }
                            }}
                        />

                        <Pressable
                            style={styles.doneButton}
                            onPress={() =>
                                setShowPicker(false)
                            }
                            accessibilityRole="button"
                        >
                            <AppText
                                variant="button"
                                color={colors.primary}
                            >
                                Done
                            </AppText>
                        </Pressable>
                    </View>
                )}

            <FieldFeedback
                error={error}
                hint={hint}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'stretch',
        gap: spacing.sm,
    },

    dateButton: {
        flex: 1,
        minWidth: 0,

        flexDirection: 'row',
        alignItems: 'center',

        gap: spacing.smPlus,
        paddingVertical: spacing.sm,
    },

    value: {
        flex: 1,
        fontSize: typography.input.fontSize,
        lineHeight: typography.input.lineHeight,
        includeFontPadding: false,
    },

    clearButton: {
        width: layout.minTouchTarget,
        minHeight: layout.minTouchTarget,

        backgroundColor: colors.inputBackground,

        borderWidth: 1,
        borderColor: colors.inputBorder,
        borderRadius: radius.md,

        alignItems: 'center',
        justifyContent: 'center',
    },

    iosPicker: {
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        padding: spacing.md,
    },

    doneButton: {
        minHeight: layout.minTouchTarget,
        alignItems: 'center',
        justifyContent: 'center',
    },
});