import { useLocalization as useUiLocalization, useLocalization } from '@/localization';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { View, Modal, Pressable, ScrollView, StyleSheet, AccessibilityInfo, Platform } from 'react-native';
import { AppText } from './AppText';
import { AppIcon } from './AppIcon';
import { IconButton } from './IconButton';
import { FieldLabel } from './FieldLabel';
import { FieldFeedback } from './FieldFeedback';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { colors, spacing, radius, layout, shadows, formStyles } from '@/theme';
import type { IconName } from './iconRegistry';
import { useFieldAccessibilityLabel } from '@/hooks/useFieldAccessibilityLabel';

export type SelectOption = { label: string; value: string };

type SelectFieldProps = {
    testID?: string;
    label?: string;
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
    optionsDirection?: 'ltr' | 'rtl';
};

export function SelectField({
    testID,
    label,
    value,
    options,
    onChange,
    placeholder: suppliedPlaceholder,
    leadingIcon,
    hint,
    error,
    required = false,
    optional = false,
    disabled = false,
    variant = 'input',
    accessibilityLabel,
    optionsDirection,
}: SelectFieldProps) {
    const { t: localize } = useUiLocalization();
    const placeholder = suppliedPlaceholder ?? localize('review.select_option');
    const [visible, setVisible] = useState(false);
    const fieldRef = useRef<ComponentRef<typeof Pressable>>(null);
    const dialogTitleRef = useRef<ComponentRef<typeof View>>(null);
    const restoreFocusPending = useRef(false);
    const { direction, isRTL } = useLocalization();
    const reduceMotion = useReducedMotion();
    const selected = options.find(option => option.value === value);

    function focusDialogTitle() {
        if (dialogTitleRef.current) {
            AccessibilityInfo.sendAccessibilityEvent(dialogTitleRef.current, 'focus');
        }
    }

    function restoreFieldFocus() {
        if (fieldRef.current) {
            AccessibilityInfo.sendAccessibilityEvent(fieldRef.current, 'focus');
        }
    }

    function close() {
        restoreFocusPending.current = true;
        setVisible(false);
    }

    useEffect(() => {
        if (visible || !restoreFocusPending.current || Platform.OS === 'ios') {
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
        <View style={[formStyles.container, { direction }]}>
            {!!label && <FieldLabel label={label} required={required} optional={optional} />}
            <Pressable
                testID={testID}
                ref={fieldRef}
                disabled={disabled}
                onPress={() => setVisible(true)}
                accessibilityRole="button"
                accessibilityLabel={useFieldAccessibilityLabel(accessibilityLabel || label || placeholder, {
                    required,
                    optional,
                })}
                accessibilityValue={{ text: selected?.label ?? placeholder }}
                accessibilityHint={error ?? hint}
                accessibilityState={{ expanded: visible, disabled }}

                style={({ pressed }) => [
                    formStyles.control,
                    styles.field,
                    (visible || pressed) && formStyles.focused,
                    !!error && formStyles.invalid,
                    disabled && formStyles.disabled,
                    variant === 'surface' && styles.surfaceField,
                ]}
            >
                {leadingIcon && <AppIcon name={leadingIcon} size={24} color={colors.primary} />}
                <AppText style={styles.flex} color={selected ? colors.text : colors.textMuted}>
                    {selected?.label ?? placeholder}
                </AppText>
                <AppIcon name="chevronDown" size="md" color={colors.textSecondary} />
            </Pressable>
            <FieldFeedback error={error} hint={hint} />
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
                <View style={[styles.overlay, { direction }]}>
                    <Pressable
                        style={StyleSheet.absoluteFill}
                        onPress={close}
                        accessible={false}
                        accessibilityElementsHidden
                        importantForAccessibility="no-hide-descendants"
                    />
                    <View style={styles.dialog} accessibilityViewIsModal onAccessibilityEscape={close}>
                        <View style={styles.header}>
                            <View
                                ref={dialogTitleRef}
                                style={styles.flex}
                                accessible
                                accessibilityRole="header"
                                accessibilityLabel={accessibilityLabel || label || placeholder}
                            >
                                {!!label && (
                                    <AppText variant="h2" style={{ transform: [{ translateX: isRTL ? 2 : -2 }] }}>
                                        {label}
                                    </AppText>
                                )}
                            </View>
                            <IconButton
                                icon="close"
                                iconSize="md"
                                accessibilityLabel={localize('ui.close')}
                                onPress={close}
                                style={styles.closeButton}
                            />
                        </View>
                        <ScrollView
                            style={[styles.options, { direction: optionsDirection ?? direction }]}
                            showsVerticalScrollIndicator={false}
                        >
                            {options.map(option => {
                                const active = option.value === value;

                                return (
                                    <Pressable
                                        key={option.value}
                                        testID={testID ? `${testID}-option-${option.value}` : undefined}

                                        onPress={() => handleSelect(option.value)}

                                        accessibilityRole="radio"
                                        accessibilityState={{ checked: active }}

                                        style={({ pressed }) => [
                                            styles.option,
                                            active && styles.selectedOption,
                                            pressed && styles.pressed,
                                        ]}
                                    >
                                        <AppText
                                            style={[
                                                styles.flex,
                                                styles.optionLabel,
                                                optionsDirection && {
                                                    writingDirection: optionsDirection,
                                                    textAlign: 'left',
                                                },
                                            ]}
                                            color={active ? colors.primary : colors.text}
                                        >
                                            {option.label}
                                        </AppText>
                                        {active && <AppIcon name="check" size="md" color={colors.primary} />}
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
    flex: { flex: 1 },
    field: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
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
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md, gap: spacing.sm },
    options: { flexGrow: 0 },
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
    optionLabel: { fontWeight: '500' },
    selectedOption: { backgroundColor: colors.primaryMuted },
    pressed: { opacity: 0.75 },
    surfaceField: { backgroundColor: colors.surface },
    closeButton: { alignItems: 'flex-end' },
});
