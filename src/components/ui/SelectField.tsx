import {
    useEffect,
    useRef,
    useState,
    type ComponentRef,
} from 'react';

import {
    View,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    AccessibilityInfo,
    Platform,
} from 'react-native';

import { AppText } from './AppText';
import { AppIcon } from './AppIcon';
import { IconButton } from './IconButton';
import { FieldLabel } from './FieldLabel';
import { FieldFeedback } from './FieldFeedback';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import {
    getFieldAccessibilityLabel,
} from '@/utils/accessibility';

import {
    colors,
    spacing,
    radius,
    layout,
    shadows,
    formStyles,
} from '@/theme';

import { useLocalization } from '@/localization';
import type { IconName } from './iconRegistry';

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
    error?: string;

    required?: boolean;
    optional?: boolean;
    disabled?: boolean;

    variant?: 'input' | 'surface';
    accessibilityLabel?: string;
    leadingIcon?: IconName;
};

export function SelectField({
                                label,
                                value,
                                options,
                                onChange,
                                placeholder = 'Select an option',
                                leadingIcon,
                                hint,
                                error,
                                required = false,
                                optional = false,
                                disabled = false,
                                variant = 'input',
                                accessibilityLabel,
                            }: SelectFieldProps) {
    const [visible, setVisible] = useState(false);

    const fieldRef = useRef<ComponentRef<typeof Pressable>>(null);
    const dialogTitleRef = useRef<ComponentRef<typeof View>>(null);
    const restoreFocusPending = useRef(false);

    const { direction } = useLocalization();
    const reduceMotion = useReducedMotion();

    const selected = options.find(
        (option) => option.value === value,
    );

    function focusDialogTitle() {
        if (dialogTitleRef.current) {
            AccessibilityInfo.sendAccessibilityEvent(
                dialogTitleRef.current,
                'focus',
            );
        }
    }

    function restoreFieldFocus() {
        if (fieldRef.current) {
            AccessibilityInfo.sendAccessibilityEvent(
                fieldRef.current,
                'focus',
            );
        }
    }

    function close() {
        restoreFocusPending.current = true;
        setVisible(false);
    }

    useEffect(() => {
        if (
            visible ||
            !restoreFocusPending.current ||
            Platform.OS === 'ios'
        ) {
            return;
        }

        const timeout = setTimeout(() => {
            restoreFocusPending.current = false;
            restoreFieldFocus();
        }, 350);

        return () => clearTimeout(timeout);
    }, [visible]);

    function handleSelect(value: string) {
        onChange(value);
        close();
    }

    return (
        <View
            style={[
                formStyles.container,
                { direction },
            ]}
        >
            {!!label && (
                <FieldLabel
                    label={label}
                    required={required}
                    optional={optional}
                />
            )}

            <Pressable
                ref={fieldRef}
                disabled={disabled}
                onPress={() => setVisible(true)}

                accessibilityRole="button"
                accessibilityLabel={
                    getFieldAccessibilityLabel(
                        accessibilityLabel ?? label,
                        {
                            required,
                            optional,
                        },
                    )
                }
                accessibilityValue={{
                    text: selected?.label ?? placeholder,
                }}
                accessibilityHint={error ?? hint}
                accessibilityState={{
                    expanded: visible,
                    disabled,
                }}

                style={({ pressed }) => [
                    formStyles.control,
                    styles.field,
                    (visible || pressed) &&
                    formStyles.focused,
                    !!error && formStyles.invalid,
                    disabled && formStyles.disabled,
                    variant === 'surface' && styles.surfaceField,
                ]}
            >
                {leadingIcon && (
                    <AppIcon
                        name={leadingIcon}
                        size={24}
                        color={colors.primary}
                    />
                )}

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

                <AppIcon
                    name="chevronDown"
                    size="md"
                    color={colors.textSecondary}
                />
            </Pressable>

            <FieldFeedback
                error={error}
                hint={hint}
            />

            <Modal
                visible={visible}
                transparent
                animationType={reduceMotion ? 'none' : 'fade'}
                onRequestClose={close}
                onShow={focusDialogTitle}
                onDismiss={() => {
                    if (Platform.OS === 'ios') {
                        restoreFocusPending.current = false;
                        restoreFieldFocus();
                    }
                }}
            >
                <View
                    style={[
                        styles.overlay,
                        { direction },
                    ]}
                >
                    <Pressable
                        style={StyleSheet.absoluteFill}
                        onPress={close}
                        accessible={false}
                        accessibilityElementsHidden
                        importantForAccessibility="no-hide-descendants"
                    />

                    <View
                        style={styles.dialog}
                        accessibilityViewIsModal
                        onAccessibilityEscape={close}
                    >

                        <View style={styles.header}>
                            <View
                                ref={dialogTitleRef}
                                style={styles.flex}
                                accessible
                                accessibilityRole="header"
                                accessibilityLabel={
                                    label ||
                                    accessibilityLabel ||
                                    'Select an option'
                                }
                            >
                                <AppText variant="h2">
                                    {label ||
                                        accessibilityLabel ||
                                        'Select an option'}
                                </AppText>
                            </View>

                            <IconButton
                                icon="close"
                                accessibilityLabel="Close"
                                onPress={close}
                            />
                        </View>

                        <ScrollView
                            style={styles.options}
                            showsVerticalScrollIndicator={
                                false
                            }
                        >
                            {options.map((option) => {
                                const active =
                                    option.value === value;

                                return (
                                    <Pressable
                                        key={option.value}

                                        onPress={() =>
                                            handleSelect(
                                                option.value,
                                            )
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
                                            style={[
                                                styles.flex,
                                                styles.optionLabel,
                                            ]}
                                            color={
                                                active
                                                    ? colors.primary
                                                    : colors.text
                                            }
                                        >
                                            {option.label}
                                        </AppText>

                                        {active && (
                                            <AppIcon
                                                name="check"
                                                size="md"
                                                color={
                                                    colors.primary
                                                }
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
    flex: {
        flex: 1,
    },

    field: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },

    overlay: {
        flex: 1,

        justifyContent: 'center',
        alignItems: 'center',

        padding: spacing.xl,

        backgroundColor: colors.modalBackdrop,
    },

    dialog: {
        width: '100%',
        maxWidth: 400,
        maxHeight: '80%',

        padding: layout.cardPadding,

        backgroundColor: colors.surface,
        borderRadius: radius.lg,

        gap: spacing.md,

        ...shadows.elevated,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },

    options: {
        flexGrow: 0,
    },

    option: {
        flexDirection: 'row',
        alignItems: 'center',

        minHeight: layout.minTouchTarget,

        paddingHorizontal: spacing.md,
        paddingVertical: spacing.md,

        borderRadius: radius.md,
        marginBottom: spacing.xs,

        gap: spacing.sm,
    },

    optionLabel: {
        fontWeight: '500',
    },

    selectedOption: {
        backgroundColor: colors.primaryMuted,
    },

    pressed: {
        opacity: 0.75,
    },

    surfaceField: {
        backgroundColor: colors.surface,
    },
});