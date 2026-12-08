import { View, StyleSheet, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Pencil, Wrench } from 'lucide-react-native';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';

import { BicycleOverview } from '@/components/garage/BicycleOverview';
import { ComponentRow } from '@/components/garage/ComponentRow';
import { BatteryCard } from '@/components/garage/BatteryCard';

import { useGarage } from '@/context/GarageContext';
import { colors, spacing, radius } from '@/theme';

export default function GarageScreen() {
    const router = useRouter();

    const { garage } = useGarage();
    const { bicycle, components } = garage;

    const mechanicalComponents = components.filter(
        (component) => component.id !== 'battery',
    );

    const battery = components.find(
        (component) => component.id === 'battery',
    );

    const placeholder = (action: string) => {
        Alert.alert(
            action,
            'This feature will be implemented soon.',
        );
    };

    return (
        <Screen>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.flex}>
                    <AppText variant="h1">
                        Bike Maintenance Log
                    </AppText>

                    <AppText color={colors.textSecondary}>
                        Manage your electric bicycle
                    </AppText>
                </View>

                <Pressable
                    style={styles.iconButton}
                    onPress={() =>
                        router.push('/garage/edit-bicycle')
                    }
                    accessibilityRole="button"
                    accessibilityLabel="Edit bicycle"
                >
                    <Pencil
                        size={20}
                        color={colors.textSecondary}
                    />
                </Pressable>
            </View>

            {/* Bicycle overview */}
            <BicycleOverview
                bicycle={bicycle}
                onAddKm={() => router.push('/garage/add-km')}
            />

            {/* Mechanical components */}
            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <AppText
                        variant="h2"
                        style={{ flex: 1 }}
                    >
                        Components
                    </AppText>

                    <Pressable
                        style={styles.link}
                        onPress={() =>
                            router.push('/garage/service-history')
                        }
                        accessibilityRole="button"
                    >
                        <AppText
                            variant="label"
                            color={colors.primary}
                            numberOfLines={1}
                        >
                            View history
                        </AppText>
                    </Pressable>
                </View>
                <Card style={styles.componentsCard}>
                    {mechanicalComponents.map(
                        (component, index) => (
                            <View key={component.id}>
                                {index > 0 && (
                                    <View style={styles.divider} />
                                )}

                                <ComponentRow
                                    component={component}
                                    totalKm={bicycle.totalMileageKm}
                                    onPress={() =>
                                        router.push({
                                            pathname: '/garage/component/[id]',
                                            params: {
                                                id: component.id,
                                            },
                                        })
                                    }
                                />
                            </View>
                        ),
                    )}
                </Card>
            </View>

            {/* Battery */}
            {battery && (
                <View style={styles.section}>
                    <AppText variant="h2">
                        Battery
                    </AppText>

                    <BatteryCard
                        battery={battery}
                        totalKm={bicycle.totalMileageKm}
                        onPress={() =>
                            router.push({
                                pathname: '/garage/component/[id]',
                                params: {
                                    id: battery.id,
                                },
                            })
                        }
                    />
                </View>
            )}

            {/* Repair action */}
            <Pressable
                style={({ pressed }) => [
                    styles.repairButton,
                    pressed && styles.pressed,
                ]}
                onPress={() =>
                    router.push('/garage/service-form')
                }
                accessibilityRole="button"
            >
                <Wrench
                    size={20}
                    color={colors.onPrimary}
                />

                <AppText
                    variant="label"
                    color={colors.onPrimary}
                >
                    Record service
                </AppText>
            </Pressable>
        </Screen>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },

    flex: {
        flex: 1,
    },

    iconButton: {
        width: 48,
        height: 48,
        backgroundColor: colors.surface,
        borderRadius: radius.md,
        alignItems: 'center',
        justifyContent: 'center',
    },

    section: {
        gap: spacing.md,
    },

    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.md,
    },

    link: {
        minHeight: 48,
        flexShrink: 0,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: spacing.sm,
    },

    componentsCard: {
        paddingVertical: spacing.xs,
    },

    divider: {
        height: 1,
        backgroundColor: colors.divider,
    },

    repairButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 52,
        padding: spacing.md,
        gap: spacing.sm,
        borderRadius: radius.lg,
        backgroundColor: colors.primary,
    },

    pressed: {
        opacity: 0.7,
    },
});