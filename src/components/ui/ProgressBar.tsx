import {
    View,
    StyleSheet,
} from 'react-native';

import {
    colors,
    radius,
} from '@/theme';

import { useLocalization } from '@/localization';

type ProgressBarProps = {
    progress: number;
    color?: string;
    trackColor?: string;
    height?: number;
    accessibilityLabel?: string;
    accessibilityValueText?: string;
};

export function ProgressBar({
                                progress,
                                color = colors.primary,
                                trackColor = colors.primaryTrack,
                                height = 8,
                                accessibilityLabel,
                                accessibilityValueText,
                            }: ProgressBarProps) {
    const { direction } = useLocalization();

    const percentage = Number.isFinite(progress)
        ? Math.min(100, Math.max(0, progress))
        : 0;

    return (
        <View
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={accessibilityLabel}
            accessibilityValue={{
                min: 0,
                max: 100,
                now: percentage,
                text: accessibilityValueText,
            }}
            style={[
                styles.track,
                {
                    direction,
                    height,
                    backgroundColor: trackColor,
                },
            ]}
        >
            <View
                style={[
                    styles.fill,
                    {
                        width: `${percentage}%`,
                        backgroundColor: color,
                    },
                ]}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    track: {
        flexDirection: 'row',
        borderRadius: radius.full,
        overflow: 'hidden',
    },

    fill: {
        height: '100%',
        borderRadius: radius.full,
    },
});