import { useState } from 'react';

import {
    View,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
} from 'react-native';

import {
    ChevronDown,
    Check,
    X,
} from 'lucide-react-native';

import { AppText } from './AppText';
import { colors, spacing, radius } from '@/theme';

export type SelectOption = {
    label: string;
    value: string;
};

type SelectFieldProps = {
    label: string;
    value: string;
    options: SelectOption[];
    onChange: (value: string) => void;
    placeholder?: string;
    hint?: string;
};

export function SelectField({
                                label,
                                value,
                                options,
                                onChange,
                                placeholder = 'Select an option',
                                hint,
                            }: SelectFieldProps) {
    const [visible, setVisible] = useState(false);

    const selected = options.find(
        (option) => option.value === value,
    );

    const handleSelect = (value: string) => {
        onChange(value);
        setVisible(false);
    };

    return (
        <View style={styles.container}>
            <AppText variant="label">
                {label}
            </AppText>

            <Pressable
                style={styles.field}
                onPress={() => setVisible(true)}
                accessibilityRole="button"
                accessibilityLabel={`${label}: ${
                    selected?.label ?? placeholder
                }`}
                accessibilityState={{
                    expanded: visible,
                }}
            >
                <AppText
                    style={styles.flex}
                    color={
                        selected
                            ? colors.text
                            : colors.textMuted
                    }
                >
                    {selected?.label ?? placeholder}
                </AppText>

                <ChevronDown
                    size={20}
                    color={colors.textSecondary}
                />
            </Pressable>

            {hint && (
                <AppText
                    variant="caption"
                    color={colors.textSecondary}
                >
                    {hint}
                </AppText>
            )}

            <Modal
                visible={visible}
                transparent
                animationType="fade"
                onRequestClose={() => setVisible(false)}
            >
                <View style={styles.overlay}>
                    <Pressable
                        style={StyleSheet.absoluteFill}
                        onPress={() => setVisible(false)}
                        accessibilityLabel="Close selection"
                    />

                    <View
                        style={styles.dialog}
                        accessibilityViewIsModal
                    >
                        <View style={styles.header}>
                            <AppText
                                variant="h2"
                                style={styles.flex}
                            >
                                {label}
                            </AppText>

                            <Pressable
                                style={styles.closeButton}
                                onPress={() => setVisible(false)}
                                accessibilityRole="button"
                                accessibilityLabel="Close"
                            >
                                <X
                                    size={22}
                                    color={colors.textSecondary}
                                />
                            </Pressable>
                        </View>

                        <ScrollView
                            style={styles.options}
                            showsVerticalScrollIndicator={false}
                        >
                            {options.map((option) => {
                                const active =
                                    option.value === value;

                                return (
                                    <Pressable
                                        key={option.value}
                                        onPress={() =>
                                            handleSelect(option.value)
                                        }
                                        accessibilityRole="radio"
                                        accessibilityState={{
                                            checked: active,
                                        }}
                                        style={({ pressed }) => [
                                            styles.option,
                                            active &&
                                            styles.selectedOption,
                                            pressed &&
                                            styles.pressed,
                                        ]}
                                    >
                                        <AppText
                                            variant="label"
                                            style={styles.flex}
                                            color={
                                                active
                                                    ? colors.primary
                                                    : colors.text
                                            }
                                        >
                                            {option.label}
                                        </AppText>

                                        {active && (
                                            <Check
                                                size={20}
                                                color={colors.primary}
                                            />
                                        )}
                                    </Pressable>
                                );
                            })}
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: spacing.sm,
    },

    flex: {
        flex: 1,
    },

    field: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        minHeight: 52,
        paddingHorizontal: spacing.lg,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.md,
    },

    overlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.xl,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
    },

    dialog: {
        width: '100%',
        maxWidth: 400,
        maxHeight: '80%',
        padding: spacing.lg,
        backgroundColor: colors.surface,
        borderRadius: radius.xl,
        borderWidth: 1,
        borderColor: colors.border,
        gap: spacing.md,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    closeButton: {
        width: 48,
        height: 48,
        alignItems: 'center',
        justifyContent: 'center',
    },

    options: {
        flexGrow: 0,
    },

    option: {
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 52,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        borderRadius: radius.md,
        marginBottom: spacing.xs,
    },

    selectedOption: {
        backgroundColor: colors.primaryMuted,
    },

    pressed: {
        opacity: 0.7,
    },
});