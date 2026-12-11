import { useEffect } from 'react';

import {
    AccessibilityInfo,
    Platform,
    View,
    StyleSheet,
} from 'react-native';

import { AppText } from './AppText';
import { AppIcon } from './AppIcon';

import {
    colors,
    spacing,
} from '@/theme';

type FieldFeedbackProps = {
    error?: string;
    hint?: string;
};

export function FieldFeedback({error, hint}: FieldFeedbackProps) {
    useEffect(() => {
        if (Platform.OS !== 'ios' || !error) {
            return;
        }

        const timeout = setTimeout(() => {
            AccessibilityInfo.announceForAccessibilityWithOptions(
                error,
                { queue: true },
            );
        }, 500);

        return () => clearTimeout(timeout);
    }, [error]);

    if (error) {
        return (
            <View style={styles.error}>
                <AppIcon
                    name="error"
                    size="sm"
                    color={colors.danger}
                />

                <AppText
                    variant="caption"
                    color={colors.danger}
                    style={styles.message}
                    accessibilityLiveRegion="polite"
                >
                    {error}
                </AppText>
            </View>
        );
    }

    if (hint) {
        return (
            <AppText
                variant="caption"
                color={colors.textSecondary}
            >
                {hint}
            </AppText>
        );
    }

    return null;
}

const styles = StyleSheet.create({
    error: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: spacing.xs,
    },

    message: {
        flex: 1,
    },
});