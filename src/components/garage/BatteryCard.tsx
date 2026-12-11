import {
    View,
    StyleSheet,
} from 'react-native';

import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { Divider } from '@/components/ui/Divider';

import { ComponentRow } from './ComponentRow';

import {
    colors,
    spacing,
} from '@/theme';

import {
    getBatteryEnergyWh,
    type BikeComponent,
} from '@/types/garage';

import { useLocalization } from '@/localization';

type BatteryCardProps = {
    battery: BikeComponent;
    totalKm: number;
    onPress: () => void;
};

type BatteryMetricProps = {
    label: string;
    value: string;
    separated?: boolean;
};

function BatteryMetric({
                           label,
                           value,
                           separated = false,
                       }: BatteryMetricProps) {
    return (
        <View
            accessible
            accessibilityLabel={
                `${label}: ${value === '—' ? 'Unknown' : value}`
            }
            style={[
                styles.metric,
                separated && styles.separated,
            ]}
        >
            <AppText
                variant="h3"
                color={colors.primary}
                style={styles.centered}
            >
                {value}
            </AppText>

            <AppText
                variant="caption"
                color={colors.textSecondary}
                style={styles.centered}
            >
                {label}
            </AppText>
        </View>
    );
}

export function BatteryCard({
                                battery,
                                totalKm,
                                onPress,
                            }: BatteryCardProps) {
    const { locale, direction } = useLocalization();

    const energyWh = getBatteryEnergyWh(battery);

    const numberLocale =
        locale === 'he' ? 'he-IL' : 'en-US';

    function formatValue(
        value: number | null | undefined,
        unit: string,
    ): string {
        if (
            value == null ||
            !Number.isFinite(value)
        ) {
            return '—';
        }

        return `${value.toLocaleString(
            numberLocale,
            {
                maximumFractionDigits: 2,
            },
        )} ${unit}`;
    }

    return (
        <Card style={styles.card}>
            <ComponentRow
                component={battery}
                totalKm={totalKm}
                onPress={onPress}
                compact
            />

            <Divider />

            <View
                style={[
                    styles.metrics,
                    { direction },
                ]}
            >
                <BatteryMetric
                    label="Voltage"
                    value={formatValue(
                        battery.voltage,
                        'V',
                    )}
                />

                <BatteryMetric
                    label="Capacity"
                    value={formatValue(
                        battery.capacityAh,
                        'Ah',
                    )}
                    separated
                />

                <BatteryMetric
                    label="Energy"
                    value={formatValue(
                        energyWh,
                        'Wh',
                    )}
                    separated
                />
            </View>
        </Card>
    );
}

const styles = StyleSheet.create({
    card: {
        gap: spacing.md,
    },

    metrics: {
        flexDirection: 'row',
        alignItems: 'stretch',
    },

    metric: {
        flex: 1,
        minWidth: 0,

        alignItems: 'center',
        justifyContent: 'center',

        paddingHorizontal: spacing.xs,
        gap: spacing.xs,
    },

    separated: {
        borderStartWidth:
        StyleSheet.hairlineWidth,

        borderStartColor: colors.divider,
    },

    centered: {
        textAlign: 'center',
    },
});