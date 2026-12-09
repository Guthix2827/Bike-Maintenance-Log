import {
    View,
    Pressable,
    StyleSheet,
} from 'react-native';

import { ChevronRight } from 'lucide-react-native';

import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { ProgressBar } from '@/components/ui/ProgressBar';

import type {
    MaintenanceReminder,
} from '@/types/maintenance';

import {
    maintenanceIcons,
    maintenanceStatusColors,
    getMaintenanceDescription,
} from './maintenancePresentation';

import { colors, spacing, radius } from '@/theme';

type MaintenanceReminderCardProps = {
    reminder: MaintenanceReminder;
    onPress?: () => void;
};

export function MaintenanceReminderCard({
                                            reminder,
                                            onPress,
                                        }: MaintenanceReminderCardProps) {
    const Icon = maintenanceIcons[reminder.componentId];

    const statusColor =
        maintenanceStatusColors[reminder.status];

    const description =
        getMaintenanceDescription(reminder);

    return (
        <Pressable
            onPress={onPress}
            disabled={!onPress}
            accessibilityRole={onPress ? 'button' : undefined}
            style={({ pressed }) => [
                pressed && styles.pressed,
            ]}
        >
            <Card style={styles.card}>
                <View style={styles.header}>
                    <View style={styles.icon}>
                        <Icon
                            size={24}
                            color={statusColor}
                        />
                    </View>

                    <View style={styles.details}>
                        <AppText variant="h3">
                            {reminder.name}
                        </AppText>

                        <AppText
                            variant="caption"
                            color={statusColor}
                        >
                            {description}
                        </AppText>
                    </View>

                    {onPress && (
                        <ChevronRight
                            size={20}
                            color={colors.textSecondary}
                        />
                    )}
                </View>

                {reminder.progress !== null && (
                    <ProgressBar
                        progress={Math.min(
                            100,
                            reminder.progress,
                        )}
                        color={statusColor}
                    />
                )}
            </Card>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    card: {
        gap: spacing.md,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },

    icon: {
        width: 44,
        height: 44,
        borderRadius: radius.md,
        backgroundColor: colors.surfaceElevated,
        alignItems: 'center',
        justifyContent: 'center',
    },

    details: {
        flex: 1,
        gap: spacing.xs,
    },

    pressed: {
        opacity: 0.7,
    },
});