import {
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

export function FieldFeedback({
                                  error,
                                  hint,
                              }: FieldFeedbackProps) {
    if (error) {
        return (
            <View
                style={styles.error}
                accessibilityLiveRegion="polite"
            >
                <AppIcon
                    name="error"
                    size="sm"
                    color={colors.danger}
                />

                <AppText
                    variant="caption"
                    color={colors.danger}
                    style={styles.message}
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