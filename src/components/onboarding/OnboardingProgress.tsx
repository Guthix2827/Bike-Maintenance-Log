import {
    View,
    StyleSheet,
    Pressable,
} from 'react-native';

import { ArrowLeft } from 'lucide-react-native';

import { AppText } from '@/components/ui/AppText';

import {
    colors,
    spacing,
    radius,
} from '@/theme';

type OnboardingProgressProps = {
    step: number;
    totalSteps: number;
    onBack: () => void;
};

export function OnboardingProgress({
                                       step,
                                       totalSteps,
                                       onBack,
                                   }: OnboardingProgressProps) {
    return (
        <View style={styles.container}>
            <View style={styles.header}>
                {step > 0 ? (
                    <Pressable
                        style={styles.backButton}
                        onPress={onBack}
                        accessibilityRole="button"
                        accessibilityLabel="Previous step"
                        hitSlop={6}
                    >
                        <ArrowLeft
                            size={24}
                            color={colors.text}
                        />
                    </Pressable>
                ) : (
                    <View style={styles.backButton} />
                )}

                <AppText
                    variant="caption"
                    color={colors.textSecondary}
                >
                    Step {step + 1} of {totalSteps}
                </AppText>
            </View>

            <View style={styles.progress}>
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
        gap: spacing.sm,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    backButton: {
        width: 36,
        height: 48,
        alignItems: 'flex-start',
        justifyContent: 'center',
    },

    progress: {
        flexDirection: 'row',
        gap: spacing.xs,
    },

    segment: {
        flex: 1,
        height: 4,
        borderRadius: radius.full,
        backgroundColor: colors.border,
    },

    activeSegment: {
        backgroundColor: colors.primary,
    },
});