import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    View,
} from 'react-native';

import type { LucideIcon } from 'lucide-react-native';

import { useReducedMotion } from '@/hooks/useReducedMotion';
import { AppText } from './AppText';
import { AppIcon } from './AppIcon';

import type { IconName } from './iconRegistry';

import {
    typography,
    colors,
    spacing,
    radius,
    layout,
} from '@/theme';

import { useLocalization } from '@/localization';

type ButtonVariant =
    | 'primary'
    | 'secondary'
    | 'destructive';

type AppButtonProps = {
    title: string;
    onPress: () => void;
    icon?: IconName | LucideIcon;
    variant?: ButtonVariant;
    segmented?: boolean;
    disabled?: boolean;
    loading?: boolean;
};

export function AppButton({
                              title,
                              onPress,
                              icon,
                              variant = 'primary',
                              segmented = false,
                              disabled = false,
                              loading = false,
                          }: AppButtonProps) {
    const { direction } = useLocalization();
    const reduceMotion = useReducedMotion();

    const inactive = disabled || loading;

    const foreground =
        variant === 'primary'
            ? colors.onPrimary
            : variant === 'destructive'
                ? colors.danger
                : colors.text;

    const showSegment =
        variant === 'primary' &&
        segmented &&
        icon != null;

    function renderIcon() {
        if (loading) {
            if (reduceMotion) {
                return (
                    <AppIcon
                        name="clock"
                        size={showSegment ? 32 : 24}
                        color={foreground}
                    />
                );
            }

            return (
                <ActivityIndicator
                    size="small"
                    color={foreground}
                />
            );
        }

        if (!icon) {
            return null;
        }

        if (typeof icon === 'string') {
            return (
                <AppIcon
                    name={icon}
                    size={showSegment ? 32 : 24}
                    color={foreground}
                />
            );
        }

        const LegacyIcon = icon;

        return (
            <LegacyIcon
                size={showSegment ? 32 : 24}
                color={foreground}
            />
        );
    }

    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={title}
            accessibilityState={{
                disabled: inactive,
                busy: loading,
            }}
            disabled={inactive}
            onPress={onPress}
            style={({ pressed }) => [
                styles.button,
                styles[variant],
                { direction },

                showSegment && styles.segmented,

                pressed &&
                !inactive &&
                styles.pressed,

                inactive && styles.inactive,
            ]}
        >
            {showSegment ? (
                <>
                    <View style={styles.iconSegment}>
                        {renderIcon()}
                    </View>

                    <View style={styles.segmentLabel}>
                        <AppText
                            variant="button"
                            color={foreground}
                            style={styles.label}
                        >
                            {title}
                        </AppText>
                    </View>
                </>
            ) : (
                <View style={styles.content}>
                    {renderIcon()}

                    <AppText
                        variant="button"
                        color={foreground}
                        style={[
                            styles.label,
                            variant === 'destructive' &&
                            styles.destructiveLabel,
                        ]}
                    >
                        {title}
                    </AppText>
                </View>
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        minHeight: layout.buttonHeight,
        borderRadius: radius.md,
        justifyContent: 'center',
        overflow: 'hidden',
    },

    primary: {
        backgroundColor: colors.primary,
    },

    secondary: {
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
    },

    destructive: {
        backgroundColor: colors.dangerMuted,
        borderWidth: 1,
        borderColor: colors.dangerBorder,
    },

    destructiveLabel: {
        ...typography.bodyMedium,
    },

    content: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sm,

        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
    },

    segmented: {
        flexDirection: 'row',
        alignItems: 'stretch',
    },

    iconSegment: {
        width: 60,
        backgroundColor: colors.primaryDark,
        alignItems: 'center',
        justifyContent: 'center',
    },

    segmentLabel: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',

        paddingHorizontal: spacing.md,
        paddingVertical: spacing.md,
    },

    label: {
        flexShrink: 1,
        textAlign: 'center',
    },

    pressed: {
        opacity: 0.85,
    },

    inactive: {
        opacity: 0.45,
    },
});