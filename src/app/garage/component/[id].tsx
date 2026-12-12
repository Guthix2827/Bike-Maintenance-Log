import { useLocalization as useUiLocalization, useLocalization } from '@/localization';
import { View, StyleSheet, Pressable } from 'react-native';
import { useState } from 'react';
import { ServiceHistoryCard } from '@/components/garage/ServiceHistoryCard';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AppIcon } from '@/components/ui/AppIcon';
import { IconButton } from '@/components/ui/IconButton';
import { Divider } from '@/components/ui/Divider';
import type { IconName } from '@/components/ui/iconRegistry';
import { MaintenanceDistanceProgress } from '@/components/maintenance/MaintenanceDistanceProgress';
import { getMaintenanceReminder } from '@/types/maintenance';
import { useSettings } from '@/context/SettingsContext';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppButton } from '@/components/ui/AppButton';
import { InfoRow } from '@/components/ui/InfoRow';
import { ServiceActionButton } from '@/components/garage/ServiceActionButton';
import { useGarage } from '@/context/GarageContext';
import {
    getComponentKm,
    formatDate,
    formatKm,
    type ComponentId,
    getServiceHistory,
    getBatteryEnergyWh,
    isComponentConfigured,
} from '@/types/garage';
import { layout, typography, colors, spacing, radius } from '@/theme';
import { ReplacementHistoryCard } from '@/components/garage/ReplacementHistoryCard';

const componentIcons: Record<ComponentId, IconName> = {
    'front-brakes': 'brake',
    'rear-brakes': 'brake',
    'front-wheel': 'wheel',
    'rear-wheel': 'wheel',
    motor: 'motor',
    battery: 'battery',
};

type HistoryTab = 'service' | 'replacement';

const HISTORY_PAGE_SIZE = 5;

export default function ComponentDetailsScreen() {
    const { t: localize, locale } = useUiLocalization();
    const router = useRouter();
    const { id } = useLocalSearchParams<{ id: string }>();
    const { garage } = useGarage();
    const { settings } = useSettings();
    const { direction } = useLocalization();
    const [historyTab, setHistoryTab] = useState<HistoryTab>('service');
    const [visibleCount, setVisibleCount] = useState(HISTORY_PAGE_SIZE);
    const changeHistoryTab = (tab: HistoryTab) => {
        setHistoryTab(tab);
        setVisibleCount(HISTORY_PAGE_SIZE);
    };
    const component = garage.components.find(item => item.id === id);

    if (!component) {
        return (
            <Screen>
                <AppText variant="h1">{localize('ui.component_not_found')}</AppText>
                <AppButton title={localize('ui.go_back')} onPress={() => router.back()} />
            </Screen>
        );
    }

    const configured = isComponentConfigured(component);
    const energyWh = getBatteryEnergyWh(component);
    const totalKm = garage.bicycle.totalMileageKm;
    const componentKm = getComponentKm(component, totalKm);
    const reminder = getMaintenanceReminder(component, totalKm, settings.maintenance);
    const serviceHistory = getServiceHistory(garage).filter(
        record => record.componentId === component.id && record.type !== 'replacement',
    );
    const history = garage.replacementHistory
        .filter(record => record.componentId === component.id)
        .sort((a, b) => b.replacedAt.localeCompare(a.replacedAt) || b.replacedAtKm - a.replacedAtKm);
    const activeHistoryLength = historyTab === 'service' ? serviceHistory.length : history.length;
    const openEditor = (mode: 'edit' | 'replace' | 'initial') => {
        router.push({ pathname: '/garage/component-form', params: { id: component.id, mode } });
    };

    return (
        <Screen testID="component-details-screen">
            <ScreenHeader
                title={localize(`components.${component.id}`)}
                variant="secondary"
                onBack={() => router.back()}
                action={
                    <IconButton
                        testID="component-edit"
                        icon="edit"
                        variant="muted"
                        accessibilityLabel={localize('ui.edit_component')}
                        onPress={() => openEditor('edit')}
                        style={styles.editButton}
                    />
                }
            />
            <Card style={styles.card}>
                <View style={[styles.hero, { direction }]}>
                    <View style={styles.componentIcon}>
                        <AppIcon name={componentIcons[component.id]} size="xxl" color={colors.primary} />
                    </View>
                    <View style={styles.heroDetails}>
                        <AppText style={styles.componentName}>{localize(`components.${component.id}`)}</AppText>
                        <AppText color={colors.textSecondary} style={styles.heroCaption}>
                            {localize('remaining.distance_since_installation')}
                        </AppText>
                    </View>
                </View>
                {reminder ? (
                    <MaintenanceDistanceProgress
                        reminder={reminder}
                        warningPercent={settings.maintenance.warningPercent}
                    />
                ) : (
                    <View
                        accessible
                        accessibilityLabel={localize('review.distance_travelled_a11y', {
                            distance: formatKm(componentKm, localize, locale),
                        })}
                        style={styles.batteryDistance}
                    >
                        <AppText color={colors.textSecondary} style={styles.heroCaption}>
                            {localize('ui.distance_travelled')}
                        </AppText>
                        <AppText variant="metric" color={colors.primary}>
                            {formatKm(componentKm, localize, locale)}
                        </AppText>
                    </View>
                )}
                <Divider />
                <InfoRow
                    label={localize('ui.installed_on')}
                    value={formatDate(component.installedAt, localize, locale)}
                />
                <InfoRow
                    label={localize('ui.installed_at')}
                    value={formatKm(component.installedAtKm, localize, locale)}
                />
                <InfoRow label={localize('ui.current_total_km')} value={formatKm(totalKm, localize, locale)} />
                <InfoRow label={localize('ui.brand')} value={component.brand || localize('review.not_specified')} />
                <InfoRow label={localize('ui.model')} value={component.model || localize('review.not_specified')} />
                {component.id === 'battery' && (
                    <>
                        <Divider />
                        <InfoRow
                            label={localize('ui.voltage')}
                            value={
                                component.voltage !== undefined ? `${component.voltage} V` : localize('review.unknown')
                            }
                        />
                        <InfoRow
                            label={localize('ui.capacity')}
                            value={
                                component.capacityAh !== undefined
                                    ? `${component.capacityAh} Ah`
                                    : localize('review.unknown')
                            }
                        />
                        <InfoRow
                            label={localize('ui.nominal_energy')}
                            value={
                                energyWh !== null
                                    ? `${energyWh.toLocaleString('en-US', { maximumFractionDigits: 2 })} Wh`
                                    : localize('review.unknown')
                            }
                        />
                    </>
                )}
                {component.notes && (
                    <>
                        <Divider />
                        <AppText variant="caption" color={colors.textSecondary}>
                            {localize('ui.notes')}
                        </AppText>
                        <AppText>{component.notes}</AppText>
                    </>
                )}
            </Card>
            <View style={styles.section}>
                <AppText variant="h3" accessibilityRole="header">
                    {localize(configured ? 'ui.record_service' : 'ui.component_setup')}
                </AppText>
                <View style={[styles.actions, { direction }]}>
                    {configured ? (
                        <>
                            <ServiceActionButton
                                testID="component-service"
                                title={localize('ui.repair_maintenance')}
                                icon="maintenance"
                                onPress={() =>
                                    router.push({ pathname: '/garage/service-form', params: { id: component.id } })
                                }
                            />
                            <ServiceActionButton
                                testID="component-replace"
                                title={localize('ui.replacement')}
                                icon="refresh"
                                onPress={() => openEditor('replace')}
                            />
                        </>
                    ) : (
                        <ServiceActionButton
                            testID="component-setup"
                            title={localize('ui.setup_component')}
                            icon="edit"
                            onPress={() => openEditor('initial')}
                        />
                    )}
                </View>
            </View>
            <View style={styles.section}>
                <AppText variant="h3" accessibilityRole="header">
                    {localize('ui.records_history')}
                </AppText>
                <View style={[styles.historyTabs, { direction }]}>
                    <Pressable
                        testID="component-history-service"
                        style={[styles.historyTab, historyTab === 'service' && styles.historyTabActive]}
                        onPress={() => changeHistoryTab('service')}
                        accessibilityRole="tab"
                        accessibilityLabel={localize('ui.repairs_and_maintenance')}
                        accessibilityState={{ selected: historyTab === 'service' }}
                    >
                        <AppText
                            variant="label"
                            color={historyTab === 'service' ? colors.primary : colors.textSecondary}
                            style={[styles.historyTabText, historyTab === 'service' && styles.historyTabTextActive]}
                        >
                            {localize('ui.repairs_and_maintenance')}
                        </AppText>
                    </Pressable>
                    <Pressable
                        testID="component-history-replacement"
                        style={[styles.historyTab, historyTab === 'replacement' && styles.historyTabActive]}
                        onPress={() => changeHistoryTab('replacement')}
                        accessibilityRole="tab"
                        accessibilityLabel={localize('ui.replacements')}
                        accessibilityState={{ selected: historyTab === 'replacement' }}
                    >
                        <AppText
                            variant="label"
                            color={historyTab === 'replacement' ? colors.primary : colors.textSecondary}
                            style={[styles.historyTabText, historyTab === 'replacement' && styles.historyTabTextActive]}
                        >
                            {localize('ui.replacements')}
                        </AppText>
                    </Pressable>
                </View>
                {historyTab === 'service' ? (
                    serviceHistory.length === 0 ? (
                        <Card style={styles.empty}>
                            <AppIcon name="maintenance" size="xl" color={colors.textMuted} />
                            <AppText variant="h3">{localize('ui.no_service_records')}</AppText>
                            <AppText color={colors.textSecondary} style={styles.centered}>
                                {localize(
                                    'remaining.repairs_and_maintenance_performed_on_this_component_will_appear_here',
                                )}
                            </AppText>
                        </Card>
                    ) : (
                        serviceHistory
                            .slice(0, visibleCount)
                            .map(record => (
                                <ServiceHistoryCard
                                    key={record.id}
                                    record={record}
                                    componentName={localize(`components.${component.id}`)}
                                />
                            ))
                    )
                ) : history.length === 0 ? (
                    <Card style={styles.empty}>
                        <AppIcon name="refresh" size="xl" color={colors.textMuted} />
                        <AppText variant="h3">{localize('ui.no_replacements_yet')}</AppText>
                        <AppText color={colors.textSecondary} style={styles.centered}>
                            {localize('remaining.previous_components_will_appear_here_after_recording_a_replacement')}
                        </AppText>
                    </Card>
                ) : (
                    history
                        .slice(0, visibleCount)
                        .map(record => <ReplacementHistoryCard key={record.id} record={record} />)
                )}
                {activeHistoryLength > visibleCount && (
                    <AppButton
                        title={localize('ui.load_more')}
                        variant="secondary"
                        onPress={() => setVisibleCount(previous => previous + HISTORY_PAGE_SIZE)}
                    />
                )}
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    iconButton: { width: 36, height: 48, alignItems: 'flex-start', justifyContent: 'center' },
    flex: { flex: 1 },
    card: { gap: spacing.sm },
    hero: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    componentIcon: {
        width: 60,
        height: 60,
        flexShrink: 0,
        borderRadius: radius.md,
        backgroundColor: colors.primaryMuted,
        alignItems: 'center',
        justifyContent: 'center',
    },
    heroDetails: { flex: 1, minWidth: 0, gap: spacing.xsPlus },
    componentName: { ...typography.cardTitle, includeFontPadding: false },
    heroCaption: { fontSize: 12, lineHeight: 16, includeFontPadding: false },
    editButton: { borderWidth: 1, borderColor: colors.primaryTrack },
    batteryDistance: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        backgroundColor: colors.primaryMuted,
        borderRadius: radius.md,
        padding: spacing.md,
        gap: spacing.sm,
    },
    actions: { flexDirection: 'row', alignItems: 'stretch', gap: spacing.smPlus },
    section: { gap: spacing.md },
    empty: { alignItems: 'center', paddingVertical: spacing.xxl, gap: spacing.md },
    centered: { textAlign: 'center' },
    historyTabs: {
        flexDirection: 'row',
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.divider,
        borderRadius: 10,
        padding: spacing.xs,
        gap: spacing.xs,
    },
    historyTab: {
        flex: 1,
        minHeight: layout.minTouchTarget,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.sm,
        borderRadius: radius.md,
    },
    historyTabActive: { backgroundColor: colors.primaryTrack },
    historyTabText: { fontSize: 12, lineHeight: 17, fontWeight: '400', textAlign: 'center', includeFontPadding: false },
    historyTabTextActive: { fontWeight: '600' },
});
