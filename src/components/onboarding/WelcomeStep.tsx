import {
    View,
    StyleSheet,
} from 'react-native';

import {
    Bike,
    Wrench,
    Wallet,
    Smartphone,
} from 'lucide-react-native';

import { AppText } from '@/components/ui/AppText';

import {
    colors,
    spacing,
    radius,
} from '@/theme';

const features = [
    {
        icon: Bike,
        title: 'Manage your bicycle',
        description:
            'Track mileage and component history.',
    },
    {
        icon: Wrench,
        title: 'Stay on top of maintenance',
        description:
            'Get distance-based inspection reminders.',
    },
    {
        icon: Wallet,
        title: 'Track your expenses',
        description:
            'Keep your financial records organized.',
    },
    {
        icon: Smartphone,
        title: 'Offline-first',
        description:
            'Designed to work without an account or internet connection.',
    },
];

export function WelcomeStep() {
    return (
        <>
            <View style={styles.hero}>
                <View style={styles.heroIcon}>
                    <Bike
                        size={48}
                        color={colors.primary}
                        strokeWidth={1.5}
                    />
                </View>

                <AppText
                    variant="h1"
                    style={styles.center}
                >
                    Welcome to Bike Maintenance Log
                </AppText>

                <AppText
                    color={colors.textSecondary}
                    style={styles.center}
                >
                    Track maintenance. Ride safely.
                </AppText>
            </View>

            <View style={styles.features}>
                {features.map((feature) => {
                    const Icon = feature.icon;

                    return (
                        <View
                            key={feature.title}
                            style={styles.feature}
                        >
                            <View style={styles.featureIcon}>
                                <Icon
                                    size={22}
                                    color={colors.primary}
                                />
                            </View>

                            <View style={styles.details}>
                                <AppText variant="h3">
                                    {feature.title}
                                </AppText>

                                <AppText
                                    color={colors.textSecondary}
                                >
                                    {feature.description}
                                </AppText>
                            </View>
                        </View>
                    );
                })}
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    hero: {
        alignItems: 'center',
        gap: spacing.md,
        paddingVertical: spacing.xl,
    },

    heroIcon: {
        width: 88,
        height: 88,
        borderRadius: radius.xl,
        backgroundColor: colors.primaryMuted,
        alignItems: 'center',
        justifyContent: 'center',
    },

    center: {
        textAlign: 'center',
    },

    features: {
        gap: spacing.xl,
    },

    feature: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },

    featureIcon: {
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
});