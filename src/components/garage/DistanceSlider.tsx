import { useState } from 'react';

import {
    View,
    StyleSheet,
    type GestureResponderEvent,
} from 'react-native';

import Svg, {
    Circle,
    Path,
} from 'react-native-svg';

import { AppText } from '@/components/ui/AppText';

import {
    spacing,
    colors,
    shadows,
    radius,
    layout,
} from '@/theme';

import { useLocalization } from '@/localization';

const MAX_DISTANCE = 30;
const THUMB_SIZE = 20;

const ticks = [0, 5, 10, 15, 20, 25, 30];

type DistanceSliderProps = {
    value: number;
    onChange: (value: number) => void;
    disabled?: boolean;
};

function CyclingIllustration({
                                 mirrored,
                             }: {
    mirrored: boolean;
}) {
    return (
        <View
            style={{
                transform: [
                    { scaleX: mirrored ? -1 : 1 },
                ],
            }}
        >
            <Svg
                width={40}
                height={32}
                viewBox="0 0 64 48"
                fill="none"
                stroke={colors.primary}
                strokeWidth={3.5}
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <Circle
                    cx={23}
                    cy={35}
                    r={10}
                />

                <Circle
                    cx={53}
                    cy={35}
                    r={10}
                />

                <Circle
                    cx={43}
                    cy={7}
                    r={4}
                    fill={colors.primary}
                    stroke="none"
                />

                <Path
                    d={
                        'M40 15L30 25 42 31 35 41' +
                        'M40 15L48 23 54 23' +
                        'M47 23L53 35' +
                        'M3 24H12' +
                        'M1 30H10' +
                        'M5 36H10'
                    }
                />
            </Svg>
        </View>
    );
}

export function DistanceSlider({
                                   value,
                                   onChange,
                                   disabled = false,
                               }: DistanceSliderProps) {
    const { locale, isRTL } =
        useLocalization();

    const [width, setWidth] = useState(0);

    const safeValue = Number.isFinite(value)
        ? Math.max(0, value)
        : 0;

    const sliderValue = Math.min(
        safeValue,
        MAX_DISTANCE,
    );

    const progress =
        sliderValue / MAX_DISTANCE;

    const trackWidth = Math.max(
        0,
        width - THUMB_SIZE,
    );

    const position = isRTL
        ? 1 - progress
        : progress;

    const thumbCenter =
        THUMB_SIZE / 2 +
        position * trackWidth;

    const formattedValue =
        sliderValue.toLocaleString(
            locale === 'he' ? 'he-IL' : 'en-US',
            {
                maximumFractionDigits: 3,
            },
        );

    const updateValue = (
        event: GestureResponderEvent,
    ) => {
        if (disabled || trackWidth <= 0) {
            return;
        }

        const x = event.nativeEvent.locationX;

        const ratio = Math.max(
            0,
            Math.min(
                1,
                (x - THUMB_SIZE / 2) /
                trackWidth,
            ),
        );

        const nextValue = Math.round(
            (isRTL ? 1 - ratio : ratio) *
            MAX_DISTANCE,
        );

        onChange(nextValue);
    };

    return (
        <View
            style={[
                styles.container,
                disabled && styles.disabled,
            ]}
            onLayout={(event) =>
                setWidth(
                    event.nativeEvent.layout.width,
                )
            }
        >
            {/* Value bubble and cycling illustration */}

            <View
                style={styles.markerArea}
                pointerEvents="none"
                accessible={false}
                accessibilityElementsHidden
                importantForAccessibility={
                    'no-hide-descendants'
                }
            >
                {width > 0 &&
                    safeValue <= MAX_DISTANCE && (
                        <View
                            style={[
                                styles.marker,
                                {
                                    left:
                                        thumbCenter - 40,
                                },
                            ]}
                        >
                            <View style={styles.bubble}>
                                <AppText
                                    color={colors.onPrimary}
                                    style={styles.bubbleText}
                                >
                                    {formattedValue} km
                                </AppText>
                            </View>

                            <CyclingIllustration
                                mirrored={isRTL}
                            />
                        </View>
                    )}
            </View>

            {/* Interactive slider */}

            <View
                style={styles.touchArea}
                accessible
                accessibilityRole="adjustable"
                accessibilityLabel="Distance slider"
                accessibilityState={{ disabled }}
                accessibilityValue={{
                    min: 0,
                    max: MAX_DISTANCE,
                    now: sliderValue,
                    text:
                        safeValue > MAX_DISTANCE
                            ? `Slider maximum: ${MAX_DISTANCE} km. ` +
                            `Entered distance: ${safeValue} km`
                            : `${formattedValue} km`,
                }}
                accessibilityActions={
                    disabled
                        ? []
                        : [
                            { name: 'increment' },
                            { name: 'decrement' },
                        ]
                }
                onAccessibilityAction={(event) => {
                    if (disabled) {
                        return;
                    }

                    const action =
                        event.nativeEvent.actionName;

                    if (action === 'increment') {
                        onChange(
                            Math.min(
                                MAX_DISTANCE,
                                Math.floor(sliderValue) + 1,
                            ),
                        );
                    }

                    if (action === 'decrement') {
                        onChange(
                            Math.max(
                                0,
                                Math.ceil(sliderValue) - 1,
                            ),
                        );
                    }
                }}
                onStartShouldSetResponder={() =>
                    !disabled
                }
                onMoveShouldSetResponder={() =>
                    !disabled
                }
                onResponderGrant={updateValue}
                onResponderMove={updateValue}
                onResponderTerminationRequest={() =>
                    false
                }
            >
                <View
                    style={styles.track}
                    pointerEvents="none"
                >
                    <View
                        style={[
                            styles.fill,
                            {
                                width: `${progress * 100}%`,
                                left: isRTL
                                    ? undefined
                                    : 0,
                                right: isRTL
                                    ? 0
                                    : undefined,
                            },
                        ]}
                    />
                </View>

                {width > 0 && (
                    <View
                        pointerEvents="none"
                        style={[
                            styles.thumb,
                            {
                                left:
                                    thumbCenter -
                                    THUMB_SIZE / 2,
                            },
                        ]}
                    />
                )}
            </View>

            {/* Tick marks */}

            <View
                style={styles.ticks}
                pointerEvents="none"
                accessible={false}
                accessibilityElementsHidden
                importantForAccessibility={
                    'no-hide-descendants'
                }
            >
                {width > 0 &&
                    ticks.map((tick) => {
                        const ratio =
                            tick / MAX_DISTANCE;

                        const tickPosition =
                            THUMB_SIZE / 2 +
                            (isRTL
                                ? 1 - ratio
                                : ratio) *
                            trackWidth;

                        return (
                            <View
                                key={tick}
                                style={[
                                    styles.tick,
                                    {
                                        left:
                                            tickPosition -
                                            20,
                                    },
                                ]}
                            >
                                <View
                                    style={styles.tickLine}
                                />

                                <AppText
                                    color={
                                        colors.textSecondary
                                    }
                                    style={styles.tickText}
                                >
                                    {tick} km
                                </AppText>
                            </View>
                        );
                    })}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginHorizontal: spacing.md,
        direction: 'ltr',
    },

    markerArea: {
        height: 42,
        position: 'relative',
    },

    marker: {
        position: 'absolute',
        top: 0,
        width: 80,
        alignItems: 'center',
    },

    bubble: {
        backgroundColor: colors.primary,
        borderRadius: radius.full,
        paddingHorizontal: 9,
        paddingVertical: spacing.xs,
    },

    bubbleText: {
        fontSize: 12,
        fontWeight: '600',
        lineHeight: 16,
        textAlign: 'center',
        includeFontPadding: false,
    },

    touchArea: {
        height: layout.minTouchTarget,
        position: 'relative',
        justifyContent: 'center',
    },

    track: {
        height: 8,
        borderRadius: radius.md,
        backgroundColor: colors.primaryTrack,
        overflow: 'hidden',
    },

    fill: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        backgroundColor: colors.primary,
        borderRadius: radius.md,
    },

    thumb: {
        position: 'absolute',
        top: (layout.minTouchTarget - THUMB_SIZE) / 2,

        width: THUMB_SIZE,
        height: THUMB_SIZE,

        borderRadius: THUMB_SIZE / 2,
        backgroundColor: colors.surface,

        ...shadows.sliderThumb,
    },

    ticks: {
        position: 'relative',
        minHeight: 24,
        marginTop: -10,
    },

    tick: {
        position: 'absolute',
        top: 0,
        width: 40,
        alignItems: 'center',
        gap: 5,
    },

    tickLine: {
        width: 1,
        height: 5,
        backgroundColor: colors.controlMarker,
    },

    tickText: {
        fontSize: 10,
        lineHeight: 14,
        textAlign: 'center',
        includeFontPadding: false,
    },

    disabled: {
        opacity: 0.45,
    },
});