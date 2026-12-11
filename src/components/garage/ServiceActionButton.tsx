import {
    Pressable,
    StyleSheet,
} from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';

import type {
    IconName,
} from '@/components/ui/iconRegistry';

import { useLocalization } from '@/localization';

import { layout, colors, radius, spacing, shadows } from '@/theme';

type ServiceActionButtonProps = {
    title: string;
    icon: IconName;
    onPress: () => void;
};

export function ServiceActionButton({
                                        title,
                                        icon,
                                        onPress,
                                    }: ServiceActionButtonProps) {
    const { direction } = useLocalization();

    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={title}
            onPress={onPress}
            style={({ pressed }) => [
                styles.button,
                { direction },
                pressed && styles.pressed,
            ]}
        >
            <AppIcon
                name={icon}
                size={28}
                color={colors.primary}
            />

            <AppText style={styles.label}>
                {title}
            </AppText>

            <AppIcon
                name="chevronForward"
                size={14}
                color={colors.primary}
            />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        flex: 1,
        minWidth: 0,
        minHeight: layout.quickActionHeight,

        flexDirection: 'row',
        alignItems: 'center',

        gap: spacing.sm,
        paddingHorizontal: 9,
        paddingVertical: spacing.sm,

        backgroundColor: colors.primaryMuted,

        borderWidth: 1,
        borderColor: colors.primaryTrack,
        borderRadius: radius.md,

        ...shadows.subtle,
    },

    label: {
        flex: 1,
        fontSize: 12,
        lineHeight: 17,
        fontWeight: '600',
        includeFontPadding: false,
    },

    pressed: {
        backgroundColor: colors.primaryTrack,
    },
});