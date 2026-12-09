import {
    View,
    Pressable,
    StyleSheet,
} from 'react-native';

import {
    ChevronRight,
    ExternalLink,
    type LucideIcon,
} from 'lucide-react-native';

import { AppText } from '@/components/ui/AppText';
import { colors, spacing, radius } from '@/theme';

type SettingsRowProps = {
    title: string;
    description?: string;
    icon: LucideIcon;
    onPress?: () => void;
    external?: boolean;
};

export function SettingsRow({title, description, icon: Icon, onPress, external = false}: SettingsRowProps) {
    const TrailingIcon = external
        ? ExternalLink
        : ChevronRight;
    const content = (
        <>
            <View style={styles.icon}>
                <Icon
                    size={22}
                    color={colors.primary}
                />
            </View>

            <View style={styles.details}>
                <AppText variant="label">
                    {title}
                </AppText>

                {description && (
                    <AppText
                        variant="caption"
                        color={colors.textSecondary}
                    >
                        {description}
                    </AppText>
                )}
            </View>

            {onPress && (
                <TrailingIcon
                    size={20}
                    color={colors.textSecondary}
                />
            )}
        </>
    );

    if (!onPress) {
        return (
            <View style={styles.row}>
                {content}
            </View>
        );
    }

    return (
        <Pressable
            style={({ pressed }) => [
                styles.row,
                pressed && styles.pressed,
            ]}
            onPress={onPress}
            accessibilityRole="button"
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
        minHeight: 64,
    },

    icon: {
        width: 44,
        height: 44,
        borderRadius: radius.md,
        backgroundColor: colors.surfaceElevated,
        alignItems: 'center',
        justifyContent: 'center',
    },

    details: {
        flex: 1,
        gap: spacing.xs,
    },

    pressed: {
        opacity: 0.7,
    },
});