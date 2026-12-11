import {
    Pressable,
    StyleSheet,
    type StyleProp,
    type ViewStyle,
} from 'react-native';

import { AppIcon } from './AppIcon';

import type { IconName } from './iconRegistry';

import type { IconSize } from '@/theme/icons';

import {
    colors,
    radius,
    layout,
} from '@/theme';

type IconButtonVariant =
    | 'ghost'
    | 'surface'
    | 'muted'
    | 'primary'
    | 'destructive';

type IconButtonProps = {
    icon: IconName;
    accessibilityLabel: string;
    onPress: () => void;

    variant?: IconButtonVariant;
    iconSize?: IconSize | number;

    disabled?: boolean;
    style?: StyleProp<ViewStyle>;
};

const foregroundColors: Record<
    IconButtonVariant,
    string
> = {
    ghost: colors.text,
    surface: colors.text,
    muted: colors.primary,
    primary: colors.onPrimary,
    destructive: colors.danger,
};

export function IconButton({
                               icon,
                               accessibilityLabel,
                               onPress,
                               variant = 'ghost',
                               iconSize = 'lg',
                               disabled = false,
                               style,
                           }: IconButtonProps) {
    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={accessibilityLabel}
            accessibilityState={{ disabled }}
            disabled={disabled}
            onPress={onPress}
            style={({ pressed }) => [
                styles.button,
                styles[variant],

                pressed &&
                !disabled &&
                styles.pressed,

                disabled && styles.disabled,

                style,
            ]}
        >
            <AppIcon
                name={icon}
                size={iconSize}
                color={foregroundColors[variant]}
            />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        minWidth: layout.minTouchTarget,
        minHeight: layout.minTouchTarget,

        borderRadius: radius.md,

        alignItems: 'center',
        justifyContent: 'center',
    },

    ghost: {
        backgroundColor: colors.transparent,
    },

    surface: {
        backgroundColor: colors.surface,
    },

    muted: {
        backgroundColor: colors.primaryMuted,
    },

    primary: {
        backgroundColor: colors.primary,
    },

    destructive: {
        backgroundColor: colors.surface,
    },

    pressed: {
        opacity: 0.75,
    },

    disabled: {
        opacity: 0.45,
    },
});