import {
    View,
    Pressable,
    StyleSheet,
} from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';
import { FieldLabel } from '@/components/ui/FieldLabel';

import type { IconName } from '@/components/ui/iconRegistry';
import type { InstallationMethod } from '@/types/garage';

import { useLocalization } from '@/localization';
import { typography, colors, spacing, radius } from '@/theme';

type ServiceProviderFieldProps = {
    value: InstallationMethod;
    onChange: (value: InstallationMethod) => void;
    disabled?: boolean;
    label?: string;
    selfLabel?: string;
};

const options: {
    label: string;
    value: InstallationMethod;
    icon: IconName;
}[] = [
    {
        label: 'Self',
        value: 'self',
        icon: 'user',
    },
    {
        label: 'Repair shop',
        value: 'professional',
        icon: 'storefront',
    },
];

export function ServiceProviderField({
                                         value,
                                         onChange,
                                         disabled = false,
                                         label = 'Performed by',
                                         selfLabel = 'Self',
                                     }: ServiceProviderFieldProps) {
    const { direction } = useLocalization();

    return (
        <View style={styles.container}>
            <FieldLabel
                label={label}
                required
            />
            <View style={[styles.options, { direction }]}>
                {options.map((option) => {
                    const selected =
                        value === option.value;

                    const foreground = selected
                        ? colors.primary
                        : colors.textSecondary;

                    const optionLabel =
                        option.value === 'self'
                            ? selfLabel
                            : option.label;

                    return (
                        <Pressable
                            key={option.value}
                            disabled={disabled}
                            onPress={() =>
                                onChange(option.value)
                            }
                            accessibilityRole="radio"
                            accessibilityLabel={`${label}, ${optionLabel}, required`}
                            accessibilityState={{
                                checked: selected,
                                disabled,
                            }}
                            style={({ pressed }) => [
                                styles.option,
                                selected && styles.selected,
                                pressed && styles.pressed,
                                disabled && styles.disabled,
                            ]}
                        >
                            <View
                                style={[
                                    styles.iconSegment,
                                    selected &&
                                    styles.selectedSegment,
                                ]}
                            >
                                <AppIcon
                                    name={option.icon}
                                    size={26}
                                    color={foreground}
                                />
                            </View>

                            <View style={styles.labelContainer}>
                                <AppText
                                    color={foreground}
                                    style={styles.label}
                                >
                                    {optionLabel}
                                </AppText>
                            </View>
                        </Pressable>
                    );
                })}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: spacing.sm,
    },

    options: {
        flexDirection: 'row',
        alignItems: 'stretch',
        gap: spacing.smPlus,
    },

    option: {
        flex: 1,
        minWidth: 0,
        minHeight: 52,

        flexDirection: 'row',
        alignItems: 'stretch',

        backgroundColor: colors.inputBackground,
        borderWidth: 1,
        borderColor: colors.inputBorder,
        borderRadius: radius.md,

        overflow: 'hidden',
    },

    selected: {
        backgroundColor: colors.primaryMuted,
        borderColor: colors.primary,
    },

    iconSegment: {
        width: 46,
        flexShrink: 0,

        alignItems: 'center',
        justifyContent: 'center',

        backgroundColor: colors.inputSegmentBackground,

        borderEndWidth: 1,
        borderEndColor: colors.inputBorder,
    },

    selectedSegment: {
        backgroundColor: colors.primaryTrack,
        borderEndColor: colors.selectedSegmentBorder,
    },

    labelContainer: {
        flex: 1,
        minWidth: 0,
        alignItems: 'center',
        justifyContent: 'center',
        padding: spacing.xs,
    },

    label: {
        ...typography.bodySmallMedium,
        textAlign: 'center',
        includeFontPadding: false,
    },

    pressed: {
        opacity: 0.75,
    },

    disabled: {
        opacity: 0.45,
    },
});