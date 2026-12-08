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
    CalendarDays,
    X,
} from 'lucide-react-native';

import { AppText } from './AppText';
import { colors, spacing, radius } from '@/theme';

type DateFieldProps = {
    label: string;
    value: string;
    onChange: (value: string) => void;

    minimumDate?: Date;
    maximumDate?: Date;

    clearable?: boolean;
    hint?: string;
    error?: string;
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
                          }: DateFieldProps) {
    const [showPicker, setShowPicker] = useState(false);

    const selectedDate = parseLocalDate(value);

    const displayValue = value
        ? selectedDate.toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        })
        : 'Select date';

    const openPicker = () => {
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

        setShowPicker(true);
    };

    return (
        <View style={styles.container}>
            <AppText variant="label">
                {label}
            </AppText>

            <View
                style={[
                    styles.field,
                    error && styles.invalid,
                ]}
            >
                <Pressable
                    style={styles.dateButton}
                    onPress={openPicker}
                    accessibilityRole="button"
                    accessibilityLabel={`${label}: ${displayValue}`}
                >
                    <CalendarDays
                        size={21}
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

                {clearable && value !== '' && (
                    <Pressable
                        style={styles.clearButton}
                        onPress={() => onChange('')}
                        accessibilityRole="button"
                        accessibilityLabel={`Clear ${label}`}
                    >
                        <X
                            size={18}
                            color={colors.textSecondary}
                        />
                    </Pressable>
                )}
            </View>

            {Platform.OS === 'ios' && showPicker && (
                <View style={styles.iosPicker}>
                    <DateTimePicker
                        value={selectedDate}
                        mode="date"
                        display="inline"
                        themeVariant="dark"
                        minimumDate={minimumDate}
                        maximumDate={maximumDate}
                        onChange={(_, date) => {
                            if (date) {
                                onChange(
                                    toLocalDateString(date),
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
                            variant="label"
                            color={colors.primary}
                        >
                            Done
                        </AppText>
                    </Pressable>
                </View>
            )}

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

    field: {
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 52,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.md,
    },

    dateButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        minHeight: 52,
        paddingHorizontal: spacing.lg,
    },

    value: {
        flex: 1,
    },

    clearButton: {
        width: 48,
        minHeight: 48,
        alignItems: 'center',
        justifyContent: 'center',
    },

    invalid: {
        borderColor: colors.danger,
    },

    iosPicker: {
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        padding: spacing.md,
    },

    doneButton: {
        minHeight: 48,
        alignItems: 'center',
        justifyContent: 'center',
    },
});