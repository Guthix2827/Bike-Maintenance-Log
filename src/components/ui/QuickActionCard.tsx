import {
    Pressable,
    StyleSheet,
} from 'react-native';

import { AppText } from './AppText';
import { AppIcon } from './AppIcon';

import type { IconName } from './iconRegistry';

import {
    layout,
    colors,
    spacing,
    radius,
    shadows,
} from '@/theme';

import { useLocalization } from '@/localization';

type QuickActionCardProps = {
    title: string;
    icon: IconName;
    onPress: () => void;
};

export function QuickActionCard({
                                    title,
                                    icon,
                                    onPress,
                                }: QuickActionCardProps) {
    const { direction } = useLocalization();

    return (
        <Pressable
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={title}
            style={({ pressed }) => [
                styles.container,
                { direction },
                pressed && styles.pressed,
            ]}
        >
            <AppIcon
                name={icon}
                size={30}
                color={colors.primary}
            />

            <AppText style={styles.title}>
                {title}
            </AppText>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        minWidth: 0,

        flexDirection: 'row',
        alignItems: 'center',

        minHeight: layout.quickActionHeight,

        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,

        gap: spacing.sm,

        backgroundColor: colors.surface,
        borderRadius: radius.lg,

        ...shadows.card,
    },

    title: {
        fontSize: 13,
        flexShrink: 1,
    },

    pressed: {
        opacity: 0.75,
    },
});