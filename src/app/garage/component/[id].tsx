import {
    View,
    StyleSheet,
    Pressable,
} from 'react-native';
import { useState } from 'react';

import {
    ServiceHistoryCard,
} from '@/components/garage/ServiceHistoryCard';

import {
    useLocalSearchParams,
    useRouter,
} from 'expo-router';

import {
    ArrowLeft,
    Pencil,
    Wrench,
    Disc,
    CircleDot,
    Cog,
    BatteryCharging,
    History,
    type LucideIcon,
} from 'lucide-react-native';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppButton } from '@/components/ui/AppButton';
import { InfoRow } from '@/components/ui/InfoRow';

import { useGarage } from '@/context/GarageContext';

import {
    getComponentKm,
    formatDate,
    formatKm,
    type ComponentId, getServiceHistory, getBatteryEnergyWh,
} from '@/types/garage';

import { colors, spacing, radius } from '@/theme';
import {ReplacementHistoryCard} from "@/components/garage/ReplacementHistoryCard";

const componentIcons: Record<ComponentId, LucideIcon> = {
    'front-brakes': Disc,
    'rear-brakes': Disc,
    'front-wheel': CircleDot,
    'rear-wheel': CircleDot,
    motor: Cog,
    battery: BatteryCharging,
};

type HistoryTab = 'service' | 'replacement';

const HISTORY_PAGE_SIZE = 5;

export default function ComponentDetailsScreen() {
    const router = useRouter();

    const { id } = useLocalSearchParams<{
        id: string;
    }>();

    const { garage } = useGarage();

    const [historyTab, setHistoryTab] =
        useState<HistoryTab>('service');

    const [visibleCount, setVisibleCount] =
        useState(HISTORY_PAGE_SIZE);

    const changeHistoryTab = (tab: HistoryTab) => {
        setHistoryTab(tab);
        setVisibleCount(HISTORY_PAGE_SIZE);
    };

    const component = garage.components.find(
        (item) => item.id === id,
    );

    if (!component) {
        return (
            <Screen>
                <AppText variant="h1">
                    Component not found
                </AppText>

                <AppButton
                    title="Go back"
                    onPress={() => router.back()}
                />
            </Screen>
        );
    }

    const Icon = componentIcons[component.id];
    const energyWh = getBatteryEnergyWh(component);

    const totalKm = garage.bicycle.totalMileageKm;

    const componentKm = getComponentKm(
        component,
        totalKm,
    );

    const serviceHistory = getServiceHistory(garage)
        .filter(
            (record) =>
                record.componentId === component.id &&
                record.type !== 'replacement',
        );

    const history = garage.replacementHistory
        .filter(
            (record) =>
                record.componentId === component.id,
        )
        .sort(
            (a, b) =>
                b.replacedAt.localeCompare(a.replacedAt) ||
                b.replacedAtKm - a.replacedAtKm,
        );

    const activeHistoryLength =
        historyTab === 'service'
            ? serviceHistory.length
            : history.length;

    const openEditor = (
        mode: 'edit' | 'replace',
    ) => {
        router.push({
            pathname: '/garage/component-form',
            params: {
                id: component.id,
                mode,
            },
        });
    };

    return (
        <Screen>
            <View style={styles.header}>
                <Pressable
                    style={styles.iconButton}
                    onPress={() => router.back()}
                    accessibilityRole="button"
                    accessibilityLabel="Go back"
                >
                    <ArrowLeft
                        size={24}
                        color={colors.text}
                    />
                </Pressable>

                <AppText
                    variant="h1"
                    style={styles.flex}
                >
                    {component.name}
                </AppText>

                <Pressable
                    style={styles.iconButton}
                    onPress={() => openEditor('edit')}
                    accessibilityRole="button"
                    accessibilityLabel="Edit component"
                >
                    <Pencil
                        size={20}
                        color={colors.textSecondary}
                    />
                </Pressable>
            </View>

            <Card style={styles.card}>
                <View style={styles.hero}>
                    <View style={styles.componentIcon}>
                        <Icon
                            size={44}
                            color={colors.primary}
                            strokeWidth={1.5}
                        />
                    </View>

                    <AppText
                        variant="display"
                        color={colors.primary}
                    >
                        {formatKm(componentKm)}
                    </AppText>

                    <AppText color={colors.textSecondary}>
                        Since installation
                    </AppText>
                </View>

                <View style={styles.divider} />

                <InfoRow
                    label="Installed on"
                    value={formatDate(component.installedAt)}
                />

                <InfoRow
                    label="Installed at"
                    value={formatKm(component.installedAtKm)}
                />

                <InfoRow
                    label="Current total km"
                    value={formatKm(totalKm)}
                />

                <InfoRow
                    label="Brand"
                    value={component.brand || 'Not specified'}
                />

                <InfoRow
                    label="Model"
                    value={component.model || 'Not specified'}
                />

                {component.id === 'battery' && (
                    <>
                        <View style={styles.divider} />

                        <InfoRow
                            label="Voltage"
                            value={
                                component.voltage !== undefined
                                    ? `${component.voltage} V`
                                    : 'Unknown'
                            }
                        />

                        <InfoRow
                            label="Capacity"
                            value={
                                component.capacityAh !== undefined
                                    ? `${component.capacityAh} Ah`
                                    : 'Unknown'
                            }
                        />

                        <InfoRow
                            label="Nominal energy"
                            value={
                                energyWh !== null
                                    ? `${energyWh.toLocaleString('en-US', {
                                        maximumFractionDigits: 2,
                                    })} Wh`
                                    : 'Unknown'
                            }
                        />
                    </>
                )}

                {component.notes && (
                    <>
                        <View style={styles.divider} />

                        <AppText
                            variant="caption"
                            color={colors.textSecondary}
                        >
                            Notes
                        </AppText>

                        <AppText>
                            {component.notes}
                        </AppText>
                    </>
                )}
            </Card>

            <View style={styles.actions}>
                <AppButton
                    title="Record replacement"
                    icon={History}
                    variant="secondary"
                    onPress={() => openEditor('replace')}
                />

                <AppButton
                    title="Edit component details"
                    icon={Pencil}
                    variant="secondary"
                    onPress={() => openEditor('edit')}
                />

                <AppButton
                    title="Record repair / maintenance"
                    icon={Wrench}
                    onPress={() =>
                        router.push({
                            pathname: '/garage/service-form',
                            params: {
                                id: component.id,
                            },
                        })
                    }
                />
            </View>

            <View style={styles.section}>
                <AppText variant="h2">
                    History
                </AppText>

                <View style={styles.historyTabs}>
                    <Pressable
                        style={[
                            styles.historyTab,
                            historyTab === 'service' &&
                            styles.historyTabActive,
                        ]}
                        onPress={() => changeHistoryTab('service')}
                        accessibilityRole="tab"
                        accessibilityState={{
                            selected: historyTab === 'service',
                        }}
                    >
                        <AppText
                            variant="label"
                            color={
                                historyTab === 'service'
                                    ? colors.primary
                                    : colors.textSecondary
                            }
                            style={styles.historyTabText}
                        >
                            Repairs & maintenance
                        </AppText>
                    </Pressable>

                    <Pressable
                        style={[
                            styles.historyTab,
                            historyTab === 'replacement' &&
                            styles.historyTabActive,
                        ]}
                        onPress={() => changeHistoryTab('replacement')}
                        accessibilityRole="tab"
                        accessibilityState={{
                            selected: historyTab === 'replacement',
                        }}
                    >
                        <AppText
                            variant="label"
                            color={
                                historyTab === 'replacement'
                                    ? colors.primary
                                    : colors.textSecondary
                            }
                            style={styles.historyTabText}
                        >
                            Replacements
                        </AppText>
                    </Pressable>
                </View>

                {historyTab === 'service' ? (
                    serviceHistory.length === 0 ? (
                        <Card style={styles.empty}>
                            <Wrench
                                size={32}
                                color={colors.textMuted}
                            />

                            <AppText variant="h3">
                                No service records
                            </AppText>

                            <AppText
                                color={colors.textSecondary}
                                style={styles.centered}
                            >
                                Repairs and maintenance performed
                                on this component will appear here.
                            </AppText>
                        </Card>
                    ) : (
                        serviceHistory
                            .slice(0, visibleCount)
                            .map((record) => (
                                <ServiceHistoryCard
                                    key={record.id}
                                    record={record}
                                    componentName={component.name}
                                />
                            ))
                    )
                ) : (
                    history.length === 0 ? (
                        <Card style={styles.empty}>
                            <History
                                size={32}
                                color={colors.textMuted}
                            />

                            <AppText variant="h3">
                                No replacements yet
                            </AppText>

                            <AppText
                                color={colors.textSecondary}
                                style={styles.centered}
                            >
                                Previous components will appear
                                here after recording a replacement.
                            </AppText>
                        </Card>
                    ) : (
                        history
                            .slice(0, visibleCount)
                            .map((record) => (
                                <ReplacementHistoryCard
                                    key={record.id}
                                    record={record}
                                />
                            ))
                    )
                )}

                {activeHistoryLength > visibleCount && (
                    <AppButton
                        title="Load more"
                        variant="secondary"
                        onPress={() =>
                            setVisibleCount(
                                (previous) =>
                                    previous + HISTORY_PAGE_SIZE,
                            )
                        }
                    />
                )}
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },

    iconButton: {
        width: 36,
        height: 48,
        alignItems: 'flex-start',
        justifyContent: 'center',
    },

    flex: {
        flex: 1,
    },

    card: {
        gap: spacing.sm,
    },

    hero: {
        alignItems: 'center',
        paddingVertical: spacing.lg,
        gap: spacing.sm,
    },

    componentIcon: {
        width: 88,
        height: 88,
        borderRadius: radius.xl,
        backgroundColor: colors.surfaceElevated,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.sm,
    },

    divider: {
        height: 1,
        backgroundColor: colors.divider,
        marginVertical: spacing.sm,
    },

    actions: {
        gap: spacing.md,
    },

    section: {
        gap: spacing.md,
    },

    empty: {
        alignItems: 'center',
        paddingVertical: spacing.xxl,
        gap: spacing.md,
    },

    centered: {
        textAlign: 'center',
    },

    historyTabs: {
        flexDirection: 'row',
        backgroundColor: colors.surface,
        borderRadius: radius.md,
        padding: spacing.xs,
        gap: spacing.xs,
    },

    historyTab: {
        flex: 1,
        minHeight: 48,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.sm,
        borderRadius: radius.sm,
    },

    historyTabActive: {
        backgroundColor: colors.primaryMuted,
    },

    historyTabText: {
        textAlign: 'center',
    },
});