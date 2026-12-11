import { useRef, useState } from 'react';

import {
    View,
    TextInput,
    StyleSheet,
    Alert,
    Keyboard,
} from 'react-native';

import { isLoaded } from 'expo-font';
import { useRouter } from 'expo-router';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppButton } from '@/components/ui/AppButton';
import { Divider } from '@/components/ui/Divider';
import { ScreenHeader } from '@/components/ui/ScreenHeader';

import {
    DistanceSlider,
} from '@/components/garage/DistanceSlider';

import {
    DistanceConfirmation,
} from '@/components/garage/DistanceConfirmation';

import { useGarage } from '@/context/GarageContext';
import { useLocalization } from '@/localization';

import { getFontFamily } from '@/theme/fonts';

import {
    typography,
    colors,
    spacing,
    radius,
} from '@/theme';

export default function AddKmScreen() {
    const router = useRouter();

    const { garage, addKm, isSaving } =
        useGarage();

    const { locale, direction, isRTL } =
        useLocalization();

    const [distance, setDistance] =
        useState('');

    const [focused, setFocused] =
        useState(false);

    const [showConfirmation, setShowConfirmation] =
        useState(false);

    const savingRef = useRef(false);

    const currentKm =
        garage.bicycle.totalMileageKm;

    const parsedDistance = Number(distance);

    const isValid =
        distance.trim() !== '' &&
        Number.isFinite(parsedDistance) &&
        parsedDistance > 0 &&
        Number.isFinite(
            currentKm + parsedDistance,
        );

    const newTotalKm = isValid
        ? currentKm + parsedDistance
        : currentKm;

    const numberLocale =
        locale === 'he' ? 'he-IL' : 'en-US';

    const format = (value: number) =>
        value.toLocaleString(numberLocale, {
            maximumFractionDigits: 3,
        });

    const fontFamily =
        getFontFamily(locale, '600');

    const handleRequestSave = () => {
        if (!isValid || isSaving) {
            return;
        }

        Keyboard.dismiss();

        setShowConfirmation(true);
    };

    const handleConfirm = async () => {
        if (
            !isValid ||
            isSaving ||
            savingRef.current
        ) {
            return;
        }

        savingRef.current = true;

        try {
            const saved = await addKm(
                parsedDistance,
            );

            if (!saved) {
                setShowConfirmation(false);

                Alert.alert(
                    'Unable to save distance',
                    'The mileage could not be saved.',
                );

                return;
            }

            setShowConfirmation(false);

            router.back();
        } catch {
            setShowConfirmation(false);

            Alert.alert(
                'Unable to save distance',
                'The mileage could not be saved.',
            );
        } finally {
            savingRef.current = false;
        }
    };

    return (
        <Screen>
            <ScreenHeader
                title="Add km"
                variant="secondary"
                onBack={() => {
                    if (!isSaving) {
                        router.back();
                    }
                }}
            />

            <Card style={styles.card}>
                {/* Current mileage */}

                <View
                    accessible
                    accessibilityLabel={
                        `Current total mileage: ${format(currentKm)} kilometers`
                    }
                    style={[
                        styles.currentMileage,
                        { direction },
                    ]}
                >
                    <View style={styles.roadIcon}>
                        <AppIcon
                            name="road"
                            size={42}
                            color={colors.primary}
                        />
                    </View>

                    <View style={styles.currentDetails}>
                        <AppText
                            variant="caption"
                            color={colors.textSecondary}
                            style={styles.metricLabel}
                        >
                            Current total km
                        </AppText>

                        <AppText
                            variant="metric"
                            color={colors.primary}
                            style={styles.metric}
                        >
                            {format(currentKm)}

                            <AppText
                                color={colors.textSecondary}
                                style={styles.unit}
                            >
                                {' km'}
                            </AppText>
                        </AppText>
                    </View>
                </View>

                <Divider />

                {/* Distance input */}

                <View style={styles.distanceSection}>
                    <AppText style={styles.fieldLabel}>
                        Distance travelled
                    </AppText>

                    <View
                        style={[
                            styles.inputContainer,
                            { direction },
                            focused && styles.focused,
                        ]}
                    >
                        <TextInput
                            style={[
                                styles.input,

                                {
                                    textAlign:
                                        isRTL
                                            ? 'right'
                                            : 'left',
                                },

                                isLoaded(fontFamily) && {
                                    fontFamily,
                                    fontWeight: 'normal',
                                },
                            ]}
                            editable={!isSaving}
                            value={distance}
                            allowFontScaling
                            accessibilityState={{
                                disabled: isSaving,
                            }}
                            accessibilityHint="Enter the distance travelled in kilometers."
                            onChangeText={(value) =>
                                setDistance(
                                    value.replace(',', '.'),
                                )
                            }
                            onFocus={() =>
                                setFocused(true)
                            }
                            onBlur={() =>
                                setFocused(false)
                            }
                            keyboardType="decimal-pad"
                            placeholder="0"
                            placeholderTextColor={
                                colors.textMuted
                            }
                            selectionColor={colors.primary}
                            accessibilityLabel={
                                'Distance travelled in km'
                            }
                        />

                        <AppText
                            color={colors.textSecondary}
                            style={styles.inputUnit}
                        >
                            km
                        </AppText>
                    </View>

                    <DistanceSlider
                        value={
                            isValid
                                ? parsedDistance
                                : 0
                        }
                        disabled={isSaving}
                        onChange={(value) =>
                            setDistance(String(value))
                        }
                    />

                    <View style={styles.note}>
                        <AppIcon
                            name="info"
                            size="sm"
                            color={colors.textSecondary}
                        />

                        <AppText
                            color={colors.textSecondary}
                            style={styles.sliderNote}
                        >
                            Enter any distance manually,
                            including over 30 km.
                        </AppText>
                    </View>
                </View>

                <Divider />

                {/* New mileage preview */}

                <View
                    accessible
                    accessibilityLabel={
                        `New total mileage: ${format(newTotalKm)} kilometers`
                    }
                    style={[
                        styles.totalPreview,
                        { direction },
                    ]}
                >
                    <AppText
                        style={styles.totalLabel}
                    >
                        New total km
                    </AppText>

                    <AppText
                        variant="metric"
                        color={colors.primary}
                        style={styles.metric}
                    >
                        {format(newTotalKm)}

                        <AppText
                            color={colors.textSecondary}
                            style={styles.unit}
                        >
                            {' km'}
                        </AppText>
                    </AppText>
                </View>

                <AppButton
                    title="Save distance"
                    icon="check"
                    segmented
                    disabled={!isValid || isSaving}
                    onPress={handleRequestSave}
                />
            </Card>

            {/* Maintenance information */}

            <View
                style={[
                    styles.note,
                    styles.maintenanceNote,
                    { direction },
                ]}
            >
                <AppIcon
                    name="info"
                    size="lg"
                    color={colors.textSecondary}
                />

                <AppText
                    color={colors.textSecondary}
                    style={styles.noteText}
                >
                    Adding distance automatically updates
                    your component mileage and
                    maintenance reminders.
                </AppText>
            </View>

            <DistanceConfirmation
                visible={showConfirmation}
                currentKm={currentKm}
                distance={
                    isValid ? parsedDistance : 0
                }
                isSaving={isSaving}
                onCancel={() =>
                    setShowConfirmation(false)
                }
                onConfirm={handleConfirm}
            />
        </Screen>
    );
}

const styles = StyleSheet.create({
    card: {
        gap: 18,
    },

    currentMileage: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },

    roadIcon: {
        width: 60,
        height: 60,
        backgroundColor: colors.primaryMuted,
        borderRadius: radius.md,
        alignItems: 'center',
        justifyContent: 'center',
    },

    currentDetails: {
        flex: 1,
        minWidth: 0,
    },

    metricLabel: {
        fontSize: 12,
        lineHeight: 16,
        includeFontPadding: false,
    },

    metric: {
        fontSize: 28,
        lineHeight: 36,
        fontWeight: '700',
        includeFontPadding: false,
    },

    unit: {
        fontSize: 13,
        fontWeight: '400',
        lineHeight: 18,
    },

    distanceSection: {
        gap: spacing.md,
    },

    fieldLabel: {
        ...typography.bodyMedium,
        includeFontPadding: false,
    },

    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',

        minHeight: 76,

        paddingHorizontal: spacing.lg,

        backgroundColor: colors.inputBackground,

        borderWidth: 1,
        borderColor: colors.inputBorder,
        borderRadius: radius.md,

        gap: spacing.sm,
    },

    focused: {
        borderColor: colors.primary,
    },

    input: {
        flex: 1,
        minWidth: 0,

        fontSize: 36,
        fontWeight: '600',
        lineHeight: 48,

        color: colors.text,

        paddingVertical: spacing.sm,
        paddingHorizontal: 0,

        includeFontPadding: false,
        writingDirection: 'ltr',
    },

    inputUnit: {
        fontSize: 18,
        lineHeight: 24,
    },

    totalPreview: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',

        backgroundColor: colors.primaryMuted,
        borderRadius: radius.md,

        padding: spacing.mdPlus,
        gap: spacing.sm,
    },

    totalLabel: {
        flexShrink: 1,
        ...typography.bodyMedium,
    },

    note: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: spacing.sm,
    },

    sliderNote: {
        flex: 1,
        fontSize: 11,
        lineHeight: 18,
        includeFontPadding: false,
    },

    maintenanceNote: {
        paddingHorizontal: spacing.xs,
    },

    noteText: {
        flex: 1,
        fontSize: typography.captionCompact.fontSize,
        lineHeight: typography.captionCompact.lineHeight,
        includeFontPadding: false,
    },
});