import { useState } from 'react';
import {
    View,
    TextInput,
    StyleSheet,
    Pressable, Alert,
} from 'react-native';

import { useRouter } from 'expo-router';
import { ArrowLeft, Gauge, Check } from 'lucide-react-native';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';

import { useGarage } from '@/context/GarageContext';
import { colors, spacing, radius } from '@/theme';

const quickDistances = [10, 20, 50, 100];

export default function AddKmScreen() {
    const router = useRouter();

    const { garage, addKm, isSaving } = useGarage();

    const [distance, setDistance] = useState('');

    const currentKm = garage.bicycle.totalMileageKm;
    const parsedDistance = Number(distance);

    const isValid =
        distance.trim() !== '' &&
        Number.isFinite(parsedDistance) &&
        parsedDistance > 0 &&
        Number.isFinite(currentKm + parsedDistance);

    const newTotalKm = isValid
        ? currentKm + parsedDistance
        : currentKm;

    const handleSave = async () => {
        if (!isValid || isSaving) {
            return;
        }

        const saved = await addKm(parsedDistance);

        if (!saved) {
            Alert.alert(
                'Unable to save distance',
                'The mileage could not be saved.',
            );

            return;
        }

        router.back();
    };
    return (
        <Screen>
            <View style={styles.header}>
                <Pressable
                    style={styles.iconButton}
                    disabled={isSaving}
                    onPress={() => router.back()}
                    accessibilityRole="button"
                    accessibilityLabel="Go back"
                    hitSlop={6}
                >
                    <ArrowLeft size={24} color={colors.text} />
                </Pressable>

                <AppText variant="h1" style={styles.flex}>
                    Add km
                </AppText>
            </View>
            <Card style={styles.currentCard}>
                <Gauge
                    size={28}
                    color={colors.primary}
                />

                <AppText color={colors.textSecondary}>
                    Current total km
                </AppText>

                <AppText variant="display">
                    {currentKm.toLocaleString('en-US')} km
                </AppText>
            </Card>

            <View style={styles.section}>
                <AppText variant="label">
                    Distance travelled
                </AppText>

                <View style={styles.inputContainer}>
                    <TextInput
                        style={styles.input}
                        editable={!isSaving}
                        value={distance}
                        onChangeText={(value) =>
                            setDistance(value.replace(',', '.'))
                        }
                        keyboardType="decimal-pad"
                        placeholder="0"
                        placeholderTextColor={colors.textMuted}
                        selectionColor={colors.primary}
                        accessibilityLabel="Distance travelled in km"
                    />

                    <AppText
                        variant="h2"
                        color={colors.textSecondary}
                    >
                        km
                    </AppText>
                </View>

                <View style={styles.quickActions}>
                    {quickDistances.map((km) => (
                        <Pressable
                            key={km}
                            style={[
                                styles.quickButton,
                                distance === String(km) &&
                                styles.quickButtonActive,
                            ]}
                            disabled={isSaving}
                            onPress={() =>
                                setDistance(String(km))
                            }
                            accessibilityRole="button"
                        >
                            <AppText
                                variant="label"
                                color={colors.primary}
                            >
                                {km} km
                            </AppText>
                        </Pressable>
                    ))}
                </View>
            </View>

            <Card style={styles.previewCard}>
                <AppText color={colors.textSecondary}>
                    New total km
                </AppText>

                <AppText
                    variant="display"
                    color={colors.primary}
                >
                    {newTotalKm.toLocaleString('en-US')} km
                </AppText>
            </Card>

            <Pressable
                style={[
                    styles.saveButton,
                    (!isValid || isSaving) && styles.disabled,
                ]}
                disabled={!isValid || isSaving}
                onPress={handleSave}
                accessibilityRole="button"
            >
                <Check
                    size={20}
                    color={colors.onPrimary}
                />

                <AppText
                    variant="h3"
                    color={colors.onPrimary}
                >
                    {isSaving ? 'Saving...' : 'Save distance'}
                </AppText>
            </Pressable>
        </Screen>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },

    flex: {
        flex: 1,
    },

    iconButton: {
        width: 36,
        height: 48,
        alignItems: 'flex-start',
        justifyContent: 'center',
    },

    currentCard: {
        gap: spacing.sm,
    },

    section: {
        gap: spacing.md,
    },

    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: radius.lg,
        paddingHorizontal: spacing.lg,
        minHeight: 72,
    },

    input: {
        flex: 1,
        fontSize: 32,
        fontWeight: '700',
        color: colors.text,
        paddingVertical: spacing.md,
    },

    quickActions: {
        flexDirection: 'row',
        gap: spacing.sm,
    },

    quickButton: {
        flex: 1,
        minHeight: 48,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.surface,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
    },

    quickButtonActive: {
        backgroundColor: colors.primaryMuted,
        borderColor: colors.primary,
    },

    previewCard: {
        gap: spacing.sm,
    },

    saveButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sm,
        minHeight: 52,
        backgroundColor: colors.primary,
        borderRadius: radius.lg,
    },

    disabled: {
        opacity: 0.4,
    },
});