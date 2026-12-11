import {
    ActivityIndicator,
    StyleSheet,
    View,
    useWindowDimensions,
} from 'react-native';

import {
    useEffect,
    useState,
} from 'react';

import {
    AccessibilityInfo,
} from 'react-native';

import { AppText } from '@/components/ui/AppText';

import {
    typography,
    colors,
    radius,
    spacing,
} from '@/theme';

export function StartupLoadingScreen() {
    const [reduceMotion, setReduceMotion] =
        useState(true);

    const { fontScale } = useWindowDimensions();

    useEffect(() => {
        let active = true;

        void AccessibilityInfo
            .isReduceMotionEnabled()
            .then((enabled) => {
                if (active) {
                    setReduceMotion(enabled);
                }
            })
            .catch(console.error);

        const subscription =
            AccessibilityInfo.addEventListener(
                'reduceMotionChanged',
                setReduceMotion,
            );

        return () => {
            active = false;
            subscription.remove();
        };
    }, []);

    return (
        <View
            style={styles.container}
            accessibilityRole="progressbar"
            accessibilityLabel="Starting application"
            accessibilityState={{ busy: true }}
        >
            <View style={styles.spinnerContainer}>
                {reduceMotion ? (
                    <View style={styles.staticSpinner} />
                ) : (
                    <ActivityIndicator
                        size="large"
                        color={colors.primary}
                    />
                )}
            </View>

            <AppText style={styles.title}>
                Starting application...
            </AppText>

            <AppText
                color={colors.textSecondary}
                style={[
                    styles.description,
                    {
                        marginTop:
                            fontScale > 1.5
                                ? spacing.md
                                : spacing.sm,
                    },
                ]}
            >
                Please wait.
            </AppText>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: spacing.xl,
    },

    spinnerContainer: {
        width: 36,
        height: 36,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },

    staticSpinner: {
        width: 34,
        height: 34,
        borderRadius: radius.full,
        borderWidth: 3,
        borderColor: colors.primaryTrack,
        borderTopColor: colors.primary,
    },

    title: {
        fontSize: 14,
        lineHeight: 22,
        fontWeight: '500',
        textAlign: 'center',
        includeFontPadding: false,
    },

    description: {
        fontSize: typography.captionCompact.fontSize,
        lineHeight: typography.captionCompact.lineHeight,
        textAlign: 'center',
        includeFontPadding: false,
    },
});