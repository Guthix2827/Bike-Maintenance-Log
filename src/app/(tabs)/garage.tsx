import { Fragment } from 'react';

import {
    View,
    StyleSheet,
} from 'react-native';

import { useRouter } from 'expo-router';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { Divider } from '@/components/ui/Divider';

import {
    SectionHeader,
} from '@/components/ui/SectionHeader';

import {
    BicycleOverview,
} from '@/components/garage/BicycleOverview';

import {
    ComponentRow,
} from '@/components/garage/ComponentRow';

import {
    BatteryCard,
} from '@/components/garage/BatteryCard';

import { useGarage } from '@/context/GarageContext';

import { spacing } from '@/theme';

export default function GarageScreen() {
    const router = useRouter();

    const { garage } = useGarage();

    const {
        bicycle,
        components,
    } = garage;

    const mechanicalComponents =
        components.filter(
            (component) =>
                component.id !== 'battery',
        );

    const battery = components.find(
        (component) =>
            component.id === 'battery',
    );

    return (
        <Screen>
            <BicycleOverview
                bicycle={bicycle}
                onEdit={() =>
                    router.push(
                        '/garage/edit-bicycle',
                    )
                }
                onRecordService={() =>
                    router.push(
                        '/garage/service-form',
                    )
                }
            />

            {/* Mechanical components */}

            <View style={styles.section}>
                <SectionHeader
                    title="Components"
                    actionLabel="View history"
                    onAction={() =>
                        router.push(
                            '/garage/service-history',
                        )
                    }
                />

                <Card style={styles.componentsCard}>
                    {mechanicalComponents.map(
                        (component, index) => (
                            <Fragment key={component.id}>
                                {index > 0 && (
                                    <Divider />
                                )}

                                <ComponentRow
                                    component={component}
                                    totalKm={
                                        bicycle.totalMileageKm
                                    }
                                    onPress={() =>
                                        router.push({
                                            pathname:
                                                '/garage/component/[id]',
                                            params: {
                                                id: component.id,
                                            },
                                        })
                                    }
                                />
                            </Fragment>
                        ),
                    )}
                </Card>
            </View>

            {/* Battery */}

            {battery && (
                <View style={styles.section}>
                    <SectionHeader
                        title="Battery"
                    />

                    <BatteryCard
                        battery={battery}
                        totalKm={
                            bicycle.totalMileageKm
                        }
                        onPress={() =>
                            router.push({
                                pathname:
                                    '/garage/component/[id]',
                                params: {
                                    id: battery.id,
                                },
                            })
                        }
                    />
                </View>
            )}
        </Screen>
    );
}

const styles = StyleSheet.create({
    section: {
        gap: spacing.md,
    },

    componentsCard: {
        paddingVertical: 0,
    },
});