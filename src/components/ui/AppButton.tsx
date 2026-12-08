import {
    Pressable,
    StyleSheet,
} from 'react-native';

import type { LucideIcon } from 'lucide-react-native';

import { AppText } from './AppText';
import { colors, spacing, radius } from '@/theme';

type AppButtonProps = {
    title: string;
    onPress: () => void;
    icon?: LucideIcon;
    variant?: 'primary' | 'secondary';
    disabled?: boolean;
};

export function AppButton({
                              title,
                              onPress,
                              icon: Icon,
                              variant = 'primary',
                              disabled = false,
                          }: AppButtonProps) {
    const primary = variant === 'primary';

    const foreground = primary
        ? colors.onPrimary
        : colors.text;

    return (
        <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled }}
            disabled={disabled}
            onPress={onPress}
            style={({ pressed }) => [
                styles.button,
                primary
                    ? styles.primary
                    : styles.secondary,
                (pressed || disabled) && styles.inactive,
            ]}
        >
            {Icon && (
                <Icon size={20} color={foreground} />
            )}

            <AppText
                variant="label"
                color={foreground}
            >
                {title}
            </AppText>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        minHeight: 52,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sm,
        padding: spacing.md,
        borderRadius: radius.lg,
    },

    primary: {
        backgroundColor: colors.primary,
    },

    secondary: {
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
    },

    inactive: {
        opacity: 0.45,
    },
});