import {
    View,
    Pressable,
    StyleSheet,
} from 'react-native';

import { AppText } from './AppText';
import { AppIcon } from './AppIcon';

import {
    colors,
    spacing,
    layout,
} from '@/theme';

import { useLocalization } from '@/localization';

type SectionHeaderProps = {
    title: string;
    subtitle?: string;
    actionLabel?: string;
    onAction?: () => void;
};

export function SectionHeader({
                                  title,
                                  subtitle,
                                  actionLabel,
                                  onAction,
                              }: SectionHeaderProps) {
    const { direction } = useLocalization();

    return (
        <View
            style={[
                styles.container,
                { direction },
            ]}
        >
            <View style={styles.content}>
                <AppText
                    variant="h3"
                    accessibilityRole="header"
                >
                    {title}
                </AppText>

                {subtitle && (
                    <AppText
                        variant="caption"
                        color={colors.textSecondary}
                    >
                        {subtitle}
                    </AppText>
                )}
            </View>

            {actionLabel && onAction && (
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={actionLabel}
                    onPress={onAction}
                    style={({ pressed }) => [
                        styles.action,
                        pressed && styles.pressed,
                    ]}
                >
                    <AppText
                        color={colors.primary}
                        style={styles.actionLabel}
                    >
                        {actionLabel}
                    </AppText>

                    <AppIcon
                        name="chevronForward"
                        size="sm"
                        color={colors.primary}
                    />
                </Pressable>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },

    content: {
        flex: 1,
        minWidth: 0,
        gap: spacing.xs,
    },

    action: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: layout.minTouchTarget,
        minWidth: layout.minTouchTarget,
        maxWidth: '45%',
        gap: spacing.xs,
    },

    actionLabel: {
        fontWeight: '600',
        flexShrink: 1,
    },

    pressed: {
        opacity: 0.7,
    },
});