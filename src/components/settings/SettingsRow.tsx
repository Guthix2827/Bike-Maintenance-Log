import {
    View,
    Pressable,
    StyleSheet,
} from 'react-native';

import type { LucideIcon } from 'lucide-react-native';

import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';

import type {
    IconName,
} from '@/components/ui/iconRegistry';

import { useLocalization } from '@/localization';

import {
    typography,
    colors,
    spacing,
    radius,
} from '@/theme';

type SettingsRowProps = {
    title: string;
    description?: string;
    icon: IconName | LucideIcon;
    onPress?: () => void;
    external?: boolean;
    currency?: boolean;
    compact?: boolean;
};

export function SettingsRow({
                                title,
                                description,
                                icon,
                                onPress,
                                external = false,
                                currency = false,
                                compact = false,
                            }: SettingsRowProps) {
    const { direction } = useLocalization();

    const LegacyIcon =
        typeof icon !== 'string' ? icon : null;

    const content = (
        <>
            <View
                style={[
                    styles.iconContainer,
                    compact && styles.compactIconContainer,
                ]}
            >
                {typeof icon === 'string' ? (
                    <AppIcon
                        name={icon}
                        size={compact ? 30 : 42}
                        color={colors.primary}
                    />
                ) : LegacyIcon ? (
                    <LegacyIcon
                        size={compact ? 30 : 42}
                        color={colors.primary}
                    />
                ) : null}
            </View>

            <View style={styles.details}>
                <AppText style={styles.title}>
                    {title}
                </AppText>

                {!!description && (
                    <AppText
                        currency={currency}
                        color={colors.textSecondary}
                        style={styles.description}
                    >
                        {description}
                    </AppText>
                )}
            </View>

            {onPress && (
                <AppIcon
                    name={
                        external
                            ? 'externalLink'
                            : 'chevronForward'
                    }
                    size={16}
                    color={colors.textSecondary}
                />
            )}
        </>
    );

    if (!onPress) {
        return (
            <View
                accessible
                accessibilityLabel={
                    description
                        ? `${title}: ${description}`
                        : title
                }
                style={[
                    styles.row,
                    { direction },
                    compact && styles.compactRow,
                ]}
            >
                {content}
            </View>
        );
    }

    return (
        <Pressable
            style={({ pressed }) => [
                styles.row,
                { direction },
                pressed && styles.pressed,
                compact && styles.compactRow,
            ]}
            onPress={onPress}
            accessibilityRole={
                external ? 'link' : 'button'
            }
            accessibilityLabel={
                description
                    ? `${title}, ${description}`
                    : title
            }
            accessibilityHint={
                external
                    ? 'Opens an external link'
                    : undefined
            }
        >
            {content}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingVertical: spacing.mdPlus,
        minHeight: 88,
    },

    iconContainer: {
        width: 60,
        height: 60,
        flexShrink: 0,

        borderRadius: radius.md,
        backgroundColor: colors.primaryMuted,

        alignItems: 'center',
        justifyContent: 'center',
    },

    details: {
        flex: 1,
        minWidth: 0,
        gap: spacing.xsPlus,
    },

    title: {
        ...typography.bodyMedium,
        includeFontPadding: false,
    },

    description: {
        fontSize: typography.captionCompact.fontSize,
        lineHeight: typography.captionCompact.lineHeight,
        includeFontPadding: false,
    },

    pressed: {
        opacity: 0.7,
    },

    compactRow: {
        minHeight: 76,
        paddingVertical: spacing.md,
    },

    compactIconContainer: {
        width: 44,
        height: 44,
    },
});