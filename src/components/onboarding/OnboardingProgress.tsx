import {
    View,
    StyleSheet,
    Pressable,
} from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';

import { useLocalization } from '@/localization';

import {
    spacing,
    typography,
    colors,
    radius,
    layout,
} from '@/theme';

type OnboardingProgressProps = {
    step: number;
    totalSteps: number;
    onBack: () => void;
    disabled?: boolean;
};

export function OnboardingProgress({
                                       step,
                                       totalSteps,
                                       onBack,
                                       disabled = false,
                                   }: OnboardingProgressProps) {
    const { direction } = useLocalization();

    return (
        <View style={styles.container}>
            <View
                style={[
                    styles.header,
                    { direction },
                ]}
            >
                {step > 0 && (
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Previous step"
                        accessibilityState={{ disabled }}
                        disabled={disabled}
                        onPress={onBack}
                        style={({ pressed }) => [
                            styles.backButton,
                            pressed && styles.pressed,
                        ]}
                    >
                        <AppIcon
                            name="back"
                            size={26}
                            color={colors.text}
                        />
                    </Pressable>
                )}

                <AppText
                    color={colors.textSecondary}
                    style={styles.stepCount}
                    accessible
                    accessibilityLabel={`Setup, step ${step + 1} of ${totalSteps}`}
                >
                    Step {step + 1} of {totalSteps}
                </AppText>
            </View>

            <View
                accessible={false}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={[
                    styles.progress,
                    { direction },
                ]}
            >
                {Array.from(
                    { length: totalSteps },
                    (_, index) => (
                        <View
                            key={index}
                            style={[
                                styles.segment,
                                index <= step &&
                                styles.activeSegment,
                            ]}
                        />
                    ),
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: spacing.smPlus,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: layout.minTouchTarget,
    },

    backButton: {
        width: layout.minTouchTarget,
        minHeight: layout.minTouchTarget,

        alignItems: 'flex-start',
        justifyContent: 'center',
    },

    stepTitle: {
        flex: 1,
        fontSize: 13,
        lineHeight: 20,
        fontWeight: '600',
        includeFontPadding: false,
    },

    stepCount: {
        ...typography.captionCompact,
        includeFontPadding: false,
    },

    progress: {
        flexDirection: 'row',
        gap: spacing.xsPlus,
    },

    segment: {
        flex: 1,
        height: 5,
        borderRadius: radius.full,
        backgroundColor: colors.primaryTrack,
    },

    activeSegment: {
        backgroundColor: colors.primary,
    },

    pressed: {
        opacity: 0.7,
    },
});