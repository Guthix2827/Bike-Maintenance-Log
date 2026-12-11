import {
    View,
    StyleSheet,
} from 'react-native';

import { AppText } from './AppText';
import { AppIcon } from './AppIcon';
import { AppButton } from './AppButton';

import type { IconName } from './iconRegistry';

import {
    colors,
    spacing,
    radius,
} from '@/theme';

type EmptyStateAction = {
    title: string;
    onPress: () => void;
    icon?: IconName;
    segmented?: boolean;
};

type EmptyStateProps = {
    icon: IconName;
    title: string;
    description?: string;
    action?: EmptyStateAction;
};

export function EmptyState({
                               icon,
                               title,
                               description,
                               action,
                           }: EmptyStateProps) {
    return (
        <View style={styles.container}>
            <View style={styles.iconContainer}>
                <AppIcon
                    name={icon}
                    size="xxl"
                    color={colors.primary}
                />
            </View>

            <View style={styles.content}>
                <AppText
                    variant="h3"
                    accessibilityRole="header"
                    style={styles.centered}
                >
                    {title}
                </AppText>

                {description && (
                    <AppText
                        color={colors.textSecondary}
                        style={styles.centered}
                    >
                        {description}
                    </AppText>
                )}
            </View>

            {action && (
                <View style={styles.action}>
                    <AppButton
                        title={action.title}
                        icon={action.icon}
                        segmented={action.segmented}
                        onPress={action.onPress}
                    />
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        paddingVertical: spacing.xxl,
        paddingHorizontal: spacing.md,
        gap: spacing.lg,
    },

    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: radius.full,

        backgroundColor: colors.primaryMuted,

        alignItems: 'center',
        justifyContent: 'center',
    },

    content: {
        alignItems: 'center',
        gap: spacing.sm,
        width: '100%',
    },

    centered: {
        textAlign: 'center',
    },

    action: {
        width: '100%',
        maxWidth: 320,
    },
});