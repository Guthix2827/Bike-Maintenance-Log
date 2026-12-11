import { useState } from 'react';

import {
    View,
    StyleSheet,
    useWindowDimensions,
} from 'react-native';

import { AppText } from '@/components/ui/AppText';

import type {
    MaintenanceReminder,
} from '@/types/maintenance';

import {
    typography,
    colors,
    shadows,
    spacing,
    radius,
} from '@/theme';

import { useLocalization } from '@/localization';

type MaintenanceDistanceProgressProps = {
    reminder: MaintenanceReminder;
    warningPercent: number;
};

export function MaintenanceDistanceProgress({
                                                reminder,
                                                warningPercent,
                                            }: MaintenanceDistanceProgressProps) {
    const { locale, direction } = useLocalization();
    const { fontScale } = useWindowDimensions();
    const largeText = fontScale > 1.3;
    const [width, setWidth] = useState(0);

    const format = (value: number) =>
        value.toLocaleString(
            locale === 'he' ? 'he-IL' : 'en-US',
            {
                maximumFractionDigits: 3,
            },
        );

    const distance = reminder.distanceInServiceKm;

    if (
        distance === null ||
        reminder.progress === null ||
        reminder.remainingKm === null
    ) {
        return (
            <View style={styles.unknown}>
                <AppText
                    color={colors.textSecondary}
                    style={styles.smallText}
                >
                    Installation mileage is unknown.
                    Maintenance progress cannot be
                    calculated.
                </AppText>
            </View>
        );
    }

    const progress = Math.max(
        0,
        Math.min(100, reminder.progress),
    );

    const warning =
        reminder.status === 'due-soon';

    const due =
        reminder.status === 'due';

    const trackColor = due
        ? colors.danger
        : warning
            ? colors.warning
            : colors.primary;

    const foreground = due
        ? colors.danger
        : warning
            ? colors.warningText
            : colors.primary;

    const background = due
        ? colors.dangerMuted
        : warning
            ? colors.warningMuted
            : colors.primaryMuted;

    const position = progress;

    const threshold = Math.max(
        0,
        Math.min(100, warningPercent),
    );

    const thresholdPosition = threshold;

    const markerCenter =
        width * position / 100;

    const bubbleWidth = 96;

    const bubbleLeft = Math.max(
        0,
        Math.min(
            width - bubbleWidth,
            markerCenter - bubbleWidth / 2,
        ),
    );

    const overdueKm = reminder.overdueKm ?? 0;

    const remainingLabel =
        overdueKm > 0
            ? 'Distance overdue'
            : due
                ? 'Maintenance due'
                : 'Distance remaining';

    const remainingValue =
        overdueKm > 0
            ? overdueKm
            : reminder.remainingKm;

    return (
        <View style={styles.container}>
            <View
                accessible
                accessibilityRole="progressbar"
                accessibilityLabel="Maintenance progress"
                accessibilityValue={{
                    min: 0,
                    max: 100,
                    now: progress,
                    text:
                        `${format(distance)} kilometers of ` +
                        `${format(reminder.intervalKm)} kilometers. ` +
                        `${Math.round(reminder.progress)}% of maintenance interval.`,
                }}
                style={styles.progress}
                onLayout={(event) =>
                    setWidth(
                        event.nativeEvent.layout.width,
                    )
                }
            >
                <View style={styles.bubbleArea}>
                    {width > 0 && (
                        <View
                            style={[
                                styles.bubblePosition,
                                largeText ? styles.largeBubblePosition : {
                                    left: bubbleLeft,
                                    width: bubbleWidth,
                                },
                            ]}
                        >
                            <View
                                style={[
                                    styles.bubble,
                                    {
                                        backgroundColor:
                                        foreground,
                                    },
                                ]}
                            >
                                <AppText
                                    color={colors.onPrimary}
                                    style={styles.bubbleText}
                                >
                                    {format(distance)} km
                                </AppText>

                                {!largeText && <View
                                    style={[
                                        styles.bubbleArrow,
                                        {
                                            backgroundColor:
                                            foreground,
                                        },
                                    ]}
                                />}
                            </View>
                        </View>
                    )}
                </View>

                <View style={styles.trackArea}>
                    <View style={styles.track}>
                        <View
                            style={[
                                styles.fill,
                                {
                                    width: `${progress}%`,
                                    backgroundColor:
                                    trackColor,
                                    left: 0,
                                },
                            ]}
                        />
                    </View>

                    <View
                        style={[
                            styles.threshold,
                            {
                                left:
                                    `${thresholdPosition}%`,
                            },
                        ]}
                    />

                    {width > 0 && (
                        <View
                            style={[
                                styles.marker,
                                {
                                    left: markerCenter - 10,
                                    borderColor: trackColor,
                                },
                            ]}
                        />
                    )}
                </View>

                <View style={styles.scale}>
                    <AppText
                        color={colors.textSecondary}
                        style={styles.scaleText}
                    >
                        0 km
                    </AppText>

                    <AppText
                        color={colors.textSecondary}
                        style={styles.scaleText}
                    >
                        {format(reminder.intervalKm)} km
                    </AppText>
                </View>
            </View>

            <View
                accessible
                accessibilityLabel={
                    `${remainingLabel}: ` +
                    `${format(remainingValue)} kilometers`
                }
                style={[
                    styles.remaining,
                    {
                        backgroundColor: background,
                        direction,
                    },
                ]}
            >
                <AppText style={styles.remainingLabel}>
                    {remainingLabel}
                </AppText>

                <AppText
                    color={foreground}
                    style={styles.remainingValue}
                >
                    {format(remainingValue)}

                    <AppText
                        color={colors.textSecondary}
                        style={styles.unit}
                    >
                        {' km'}
                    </AppText>
                </AppText>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: spacing.lg,
        marginTop: spacing.xs,
    },

    progress: {
        marginHorizontal: spacing.xs,
        direction: 'ltr',
    },

    bubbleArea: {
        minHeight: 45,
        position: 'relative',
    },

    largeBubblePosition: {
        position: 'relative',
        width: '100%',
        paddingBottom: spacing.sm,
    },

    bubblePosition: {
        position: 'absolute',
        top: 0,
        alignItems: 'center',
    },

    bubble: {
        borderRadius: radius.md,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        alignItems: 'center',
    },

    bubbleText: {
        fontSize: 14,
        lineHeight: 18,
        fontWeight: '600',
        textAlign: 'center',
        includeFontPadding: false,
    },

    bubbleArrow: {
        position: 'absolute',
        bottom: -4,
        width: 10,
        height: 10,
        transform: [
            { rotate: '45deg' },
        ],
    },

    trackArea: {
        height: 20,
        justifyContent: 'center',
        position: 'relative',
    },

    track: {
        height: 10,
        borderRadius: radius.md,
        backgroundColor: colors.primaryTrack,
        overflow: 'hidden',
    },

    fill: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        borderRadius: radius.md,
    },

    threshold: {
        position: 'absolute',
        top: 2,
        width: 2,
        height: 16,
        backgroundColor: colors.warning,
    },

    marker: {
        position: 'absolute',
        top: 0,

        width: 20,
        height: 20,

        borderRadius: 10,
        borderWidth: 3,

        backgroundColor: colors.surface,

        ...shadows.progressMarker,
    },

    scale: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 7,
    },

    scaleText: {
        fontSize: 11,
        lineHeight: 15,
        includeFontPadding: false,
    },

    remaining: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',

        padding: spacing.md,
        borderRadius: radius.md,
        gap: spacing.sm,
    },

    remainingLabel: {
        flexShrink: 1,
        fontSize: typography.captionCompact.fontSize,
        lineHeight: typography.captionCompact.lineHeight,
        includeFontPadding: false,
    },

    remainingValue: {
        fontSize: 22,
        lineHeight: 28,
        fontWeight: '700',
        includeFontPadding: false,
    },

    unit: {
        ...typography.captionCompact,
    },

    unknown: {
        backgroundColor: colors.inputBackground,
        borderRadius: radius.md,
        padding: spacing.md,
    },

    smallText: {
        fontSize: typography.captionCompact.fontSize,
        lineHeight: typography.captionCompact.lineHeight,
        includeFontPadding: false,
    },
});