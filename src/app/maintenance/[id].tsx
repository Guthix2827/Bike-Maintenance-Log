import { useLocalization as useUiLocalization } from '@/localization';
import { View, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AppIcon } from '@/components/ui/AppIcon';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { InfoRow } from '@/components/ui/InfoRow';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useGarage } from '@/context/GarageContext';
import { useSettings } from '@/context/SettingsContext';
import { getMaintenanceReminders } from '@/types/maintenance';
import { formatDate, formatKm } from '@/types/garage';
import {
    maintenanceIconNames,
    maintenanceStatusColors,
    getMaintenanceDescription,
} from '@/components/maintenance/maintenancePresentation';
import { colors, spacing, radius } from '@/theme';
import { Divider } from '@/components/ui/Divider';

export default function MaintenanceDetailsScreen() {
    const { t: localize, locale } = useUiLocalization();
    const router = useRouter();
    const { id } = useLocalSearchParams<{ id: string }>();
    const { garage } = useGarage();
    const { settings } = useSettings();
    const reminder = getMaintenanceReminders(garage, settings.maintenance).find(item => item.componentId === id);

    if (!reminder) {
        return (
            <Screen>
                <ScreenHeader
                    title={localize('ui.reminder_not_found')}
                    variant="secondary"
                    onBack={() => router.back()}
                />
            </Screen>
        );
    }

    const statusColor = maintenanceStatusColors[reminder.status];
    const statusLabel = localize(`maintenanceStatus.${reminder.status}`);
    const description = getMaintenanceDescription(reminder, localize, locale);

    return (
        <Screen testID="maintenance-details-screen">
            {/* Header */}
            <ScreenHeader
                title={localize(`components.${reminder.componentId}`)}
                variant="secondary"
                onBack={() => router.back()}
            />
            {/* Maintenance overview */}
            <Card style={styles.card}>
                <View accessible accessibilityLabel={`${statusLabel}. ${description}`} style={styles.hero}>
                    <View style={styles.componentIcon}>
                        <AppIcon name={maintenanceIconNames[reminder.componentId]} size={44} color={statusColor} />
                    </View>
                    <AppText variant="h2" color={statusColor} style={styles.centered}>
                        {description}
                    </AppText>
                    <AppText color={colors.textSecondary} style={styles.centered}>
                        {statusLabel}
                    </AppText>
                </View>
                {reminder.progress !== null && (
                    <View style={styles.progressSection}>
                        <ProgressBar progress={reminder.progress} color={statusColor} height={8} />
                        <View style={styles.progressLabels}>
                            <AppText variant="caption" color={colors.textSecondary}>
                                {formatKm(reminder.distanceInServiceKm, localize, locale)}
                                {' / '}
                                {formatKm(reminder.intervalKm, localize, locale)}
                            </AppText>
                            <AppText variant="label" color={statusColor}>
                                {Math.round(reminder.progress)}%
                            </AppText>
                        </View>
                    </View>
                )}
                <Divider />
                <InfoRow
                    label={localize('ui.installation_date')}
                    value={formatDate(reminder.installedAt, localize, locale)}
                />
                <InfoRow
                    label={localize('ui.installed_at')}
                    value={formatKm(reminder.installedAtKm, localize, locale)}
                />
                <InfoRow
                    label={localize('ui.current_mileage')}
                    value={formatKm(reminder.currentMileageKm, localize, locale)}
                />
                <InfoRow
                    label={localize('ui.distance_in_service')}
                    value={formatKm(reminder.distanceInServiceKm, localize, locale)}
                />
                <Divider />
                <InfoRow
                    label={localize('ui.reminder_interval')}
                    value={formatKm(reminder.intervalKm, localize, locale)}
                />
                <InfoRow label={localize('ui.reminder_due_at')} value={formatKm(reminder.dueAtKm, localize, locale)} />
            </Card>
            {/* Maintenance notice */}
            <Card style={styles.notice}>
                <AppIcon name="info" size={20} color={colors.textSecondary} />
                <AppText color={colors.textSecondary} style={styles.flex}>
                    {localize('ui.intervalDisclaimer')}
                    {'\n'}
                    {localize('ui.inspectionNotice')}
                </AppText>
            </Card>
        </Screen>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    card: { gap: spacing.sm },
    hero: { alignItems: 'center', paddingVertical: spacing.lg, gap: spacing.sm },
    componentIcon: {
        width: 88,
        height: 88,
        borderRadius: radius.xl,
        backgroundColor: colors.surfaceElevated,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.sm,
    },
    centered: { textAlign: 'center' },
    progressSection: { gap: spacing.sm },
    progressLabels: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
    notice: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
});
