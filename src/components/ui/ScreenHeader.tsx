import type { ReactNode } from 'react';

import {
    View,
    StyleSheet,
} from 'react-native';

import { AppText } from './AppText';
import { IconButton } from './IconButton';

import {
    colors,
    spacing,
    layout,
} from '@/theme';

import { useLocalization } from '@/localization';

type ScreenHeaderProps = {
    title: string;
    subtitle?: string;
    variant?: 'main' | 'secondary';
    onBack?: () => void;
    backLabel?: string;
    action?: ReactNode;
};

export function ScreenHeader({
                                 title,
                                 subtitle,
                                 variant = 'main',
                                 onBack,
                                 backLabel = 'Go back',
                                 action,
                             }: ScreenHeaderProps) {
    const { direction } = useLocalization();

    return (
        <View
            style={[
                styles.container,
                { direction },
            ]}
        >
            {onBack && (
                <IconButton
                    icon="back"
                    iconSize={24}
                    accessibilityLabel={backLabel}
                    onPress={onBack}
                    style={styles.backButton}
                />
            )}

            <View style={styles.content}>
                <AppText
                    variant={
                        variant === 'main'
                            ? 'h1'
                            : 'h2'
                    }
                    color={colors.text}
                    accessibilityRole="header"
                >
                    {title}
                </AppText>

                {subtitle && (
                    <AppText
                        color={colors.textSecondary}
                    >
                        {subtitle}
                    </AppText>
                )}
            </View>

            {action != null && (
                <View style={styles.action}>
                    {action}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 0,
        minHeight: layout.minTouchTarget,
    },

    content: {
        flex: 1,
        minWidth: 0,
        gap: spacing.xs,
    },

    action: {
        flexShrink: 0,
        marginStart: spacing.sm,
    },

    backButton: {
        width: layout.minTouchTarget,
        minWidth: layout.minTouchTarget,
        minHeight: layout.minTouchTarget,
        alignItems: 'flex-start',
        padding: 0,
        transform: [{ translateY: 2 }],
    },
});