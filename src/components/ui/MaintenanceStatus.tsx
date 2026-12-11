import {
    View,
    StyleSheet,
} from 'react-native';

import { AppText } from './AppText';
import { AppIcon } from './AppIcon';

import type { IconName } from './iconRegistry';

import {
    spacing,
    radius,
    maintenanceTones,
    type MaintenanceTone,
} from '@/theme';

import { useLocalization } from '@/localization';

type MaintenanceStatusProps = {
    tone: MaintenanceTone;
    label: string;
    filled?: boolean;
    showIcon?: boolean;
};

const statusIcons: Record<
    MaintenanceTone,
    IconName
> = {
    normal: 'checkCircle',
    warning: 'warning',
    overdue: 'error',
};

export function MaintenanceStatus({
                                      tone,
                                      label,
                                      filled = false,
                                      showIcon = false,
                                  }: MaintenanceStatusProps) {
    const { direction } = useLocalization();

    const appearance = maintenanceTones[tone];

    return (
        <View
            style={[
                styles.container,
                { direction },

                filled && [
                    styles.filled,
                    {
                        backgroundColor:
                        appearance.background,
                    },
                ],
            ]}
        >
            {showIcon && (
                <AppIcon
                    name={statusIcons[tone]}
                    size="sm"
                    color={appearance.foreground}
                />
            )}

            <AppText
                variant="caption"
                color={appearance.foreground}
                style={styles.label}
            >
                {label}
            </AppText>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        flexShrink: 1,
        gap: spacing.xs,
    },

    filled: {
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: radius.sm,
    },

    label: {
        fontWeight: '600',
        flexShrink: 1,
    },
});