import {
    View,
    StyleSheet,
    Pressable,
} from 'react-native';

import {
    useLocalSearchParams,
    useRouter,
} from 'expo-router';

import {
    ArrowLeft,
    Info,
} from 'lucide-react-native';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { InfoRow } from '@/components/ui/InfoRow';
import { ProgressBar } from '@/components/ui/ProgressBar';

import { useGarage } from '@/context/GarageContext';
import { useSettings } from '@/context/SettingsContext';

import {
    getMaintenanceReminders,
} from '@/types/maintenance';

import {
    formatDate,
    formatKm,
} from '@/types/garage';

import {
    maintenanceIcons,
    maintenanceStatusColors,
    maintenanceStatusLabels,
    getMaintenanceDescription,
} from '@/components/maintenance/maintenancePresentation';

import {colors, spacing, radius, layout} from '@/theme';
import {Divider} from "@/components/ui/Divider";

export default function MaintenanceDetailsScreen() {
    const router = useRouter();

    const { id } = useLocalSearchParams<{
        id: string;
    }>();

    const { garage } = useGarage();

    const { settings } = useSettings();

    const reminder = getMaintenanceReminders(
        garage,
        settings.maintenance,
    ).find((item) => item.componentId === id);

    if (!reminder) {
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
                        accessibilityRole="header"
                    >
                        Reminder not found
                    </AppText>
                </View>
            </Screen>
        );
    }

    const Icon = maintenanceIcons[reminder.componentId];

    const statusColor =
        maintenanceStatusColors[reminder.status];

    const statusLabel =
        maintenanceStatusLabels[reminder.status];

    const description =
        getMaintenanceDescription(reminder);

    return (
        <Screen>
            {/* Header */}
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
                    accessibilityRole="header"
                    style={styles.flex}
                >
                    {reminder.name}
                </AppText>
            </View>

            {/* Maintenance overview */}
            <Card style={styles.card}>
                <View
                    accessible
                    accessibilityLabel={
                        `${statusLabel}. ${description}`
                    }
                    style={styles.hero}
                >
                    <View style={styles.componentIcon}>
                        <Icon
                            size={44}
                            color={statusColor}
                            strokeWidth={1.5}
                        />
                    </View>

                    <AppText
                        variant="h2"
                        color={statusColor}
                        style={styles.centered}
                    >
                        {description}
                    </AppText>

                    <AppText
                        color={colors.textSecondary}
                        style={styles.centered}
                    >
                        {statusLabel}
                    </AppText>
                </View>

                {reminder.progress !== null && (
                    <View style={styles.progressSection}>
                        <ProgressBar
                            progress={reminder.progress}
                            color={statusColor}
                            height={8}
                        />

                        <View style={styles.progressLabels}>
                            <AppText
                                variant="caption"
                                color={colors.textSecondary}
                            >
                                {formatKm(
                                    reminder.distanceInServiceKm,
                                )}
                                {' / '}
                                {formatKm(reminder.intervalKm)}
                            </AppText>

                            <AppText
                                variant="label"
                                color={statusColor}
                            >
                                {Math.round(reminder.progress)}%
                            </AppText>
                        </View>
                    </View>
                )}

                <Divider/>

                <InfoRow
                    label="Installation date"
                    value={formatDate(reminder.installedAt)}
                />

                <InfoRow
                    label="Installed at"
                    value={formatKm(reminder.installedAtKm)}
                />

                <InfoRow
                    label="Current mileage"
                    value={formatKm(
                        reminder.currentMileageKm,
                    )}
                />

                <InfoRow
                    label="Distance in service"
                    value={formatKm(
                        reminder.distanceInServiceKm,
                    )}
                />

                <Divider/>

                <InfoRow
                    label="Reminder interval"
                    value={formatKm(reminder.intervalKm)}
                />

                <InfoRow
                    label="Reminder due at"
                    value={formatKm(reminder.dueAtKm)}
                />
            </Card>

            {/* Maintenance notice */}
            <Card style={styles.notice}>
                <Info
                    size={20}
                    color={colors.textSecondary}
                />

                <AppText
                    color={colors.textSecondary}
                    style={styles.flex}
                >
                    Maintenance intervals are estimates.
                    Actual component condition depends on
                    usage, quality and riding conditions.
                    Inspect components regularly regardless
                    of reminder status.
                </AppText>
            </Card>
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
        minWidth: layout.minTouchTarget,
        minHeight: layout.minTouchTarget,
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

    centered: {
        textAlign: 'center',
    },

    progressSection: {
        gap: spacing.sm,
    },

    progressLabels: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.sm,
    },

    notice: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: spacing.md,
    },
});