import {
    View,
    Pressable,
    StyleSheet,
} from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';
import { ProgressBar } from '@/components/ui/ProgressBar';

import type {
    MaintenanceReminder,
} from '@/types/maintenance';

import {
    maintenanceIconNames,
    maintenanceStatusTones,
    getMaintenanceDescription,
} from './maintenancePresentation';

import {
    colors,
    spacing,
    radius,
    maintenanceTones,
} from '@/theme';

import { useLocalization } from '@/localization';

type MaintenanceReminderRowProps = {
    reminder: MaintenanceReminder;
    onPress: () => void;
};

export function MaintenanceReminderRow({
                                           reminder,
                                           onPress,
                                       }: MaintenanceReminderRowProps) {
    const { direction } = useLocalization();

    const tone =
        maintenanceStatusTones[reminder.status];

    const appearance = tone
        ? maintenanceTones[tone]
        : null;

    const description =
        getMaintenanceDescription(reminder);

    const progressDescription =
        reminder.progress !== null &&
        Number.isFinite(reminder.progress)
            ? `${Math.round(reminder.progress)}% of maintenance interval`
            : null;

    const iconColor =
        appearance?.foreground ??
        colors.textSecondary;

    const descriptionColor =
        tone === 'normal' || tone === null
            ? colors.textSecondary
            : iconColor;

    const progressColor =
        tone === 'normal'
            ? colors.accent
            : appearance?.progress ??
            colors.textSecondary;

    return (
        <Pressable
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={
                [
                    reminder.name,
                    description,
                    progressDescription,
                ].filter(Boolean).join(', ')
            }
            accessibilityHint="Opens maintenance details"
            style={({ pressed }) => [
                styles.container,
                { direction },
                pressed && styles.pressed,
            ]}
        >
            <View
                style={[
                    styles.iconContainer,
                    {
                        backgroundColor:
                            appearance?.background ??
                            colors.inputBackground,
                    },
                ]}
            >
                <AppIcon
                    name={
                        maintenanceIconNames[
                            reminder.componentId
                            ]
                    }
                    size="lg"
                    color={iconColor}
                />
            </View>

            <View style={styles.details}>
                <AppText style={styles.name}>
                    {reminder.name}
                </AppText>

                <AppText
                    variant="caption"
                    color={descriptionColor}
                >
                    {description}
                </AppText>

                {reminder.progress !== null && (
                    <View
                        accessible={false}
                        accessibilityElementsHidden
                        importantForAccessibility={
                            'no-hide-descendants'
                        }
                    >
                        <ProgressBar
                            progress={reminder.progress}
                            color={progressColor}
                            trackColor={colors.divider}
                            height={4}
                        />
                    </View>
                )}
            </View>

            <AppIcon
                name="chevronForward"
                size="sm"
                color={colors.textSecondary}
            />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',

        minHeight: 58,

        paddingVertical: spacing.smPlus,
        gap: spacing.md,
    },

    iconContainer: {
        width: 36,
        height: 36,

        borderRadius: radius.md,

        alignItems: 'center',
        justifyContent: 'center',
    },

    details: {
        flex: 1,
        minWidth: 0,
        gap: spacing.xs,
    },

    name: {
        fontSize: 13,
        fontWeight: '500',
    },

    pressed: {
        opacity: 0.7,
    },
});