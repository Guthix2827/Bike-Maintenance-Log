import { Fragment } from 'react';

import {
    View,
    StyleSheet,
} from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';
import { Card } from '@/components/ui/Card';
import { Divider } from '@/components/ui/Divider';

import {
    colors,
    spacing,
    radius,
} from '@/theme';

const features = [
    {
        icon: 'settings',
        title: 'Manage Components',
        description:
            'Track component installations, replacements and mileage history.',
    },
    {
        icon: 'maintenance',
        title: 'Stay on top of maintenance',
        description:
            'Get distance-based inspection reminders.',
    },
    {
        icon: 'calculator',
        title: 'Track your expenses',
        description:
            'Keep your financial records organized.',
    },
    {
        icon: 'mobile',
        title: 'Offline-first',
        description:
            'Designed to work without an account or internet connection.',
    },
] as const;

export function WelcomeStep() {
    return (
        <>
            <View style={styles.hero}>
                <AppText
                    color={colors.textSecondary}
                    style={styles.welcome}
                >
                    Welcome to
                </AppText>

                <AppText
                    variant="h1"
                    color={colors.textStrong}
                    style={styles.title}
                >
                    Bike Maintenance Log
                </AppText>
            </View>

            <Card>
                {features.map((feature, index) => (
                    <Fragment key={feature.icon}>
                        {index > 0 && <Divider />}

                        <View style={styles.feature}>
                            <View style={styles.featureIcon}>
                                <AppIcon
                                    name={feature.icon}
                                    size={34}
                                    color={colors.primary}
                                />
                            </View>

                            <View style={styles.details}>
                                <AppText style={styles.featureTitle}>
                                    {feature.title}
                                </AppText>

                                <AppText
                                    color={colors.textSecondary}
                                    style={styles.description}
                                >
                                    {feature.description}
                                </AppText>
                            </View>
                        </View>
                    </Fragment>
                ))}
            </Card>
        </>
    );
}

const styles = StyleSheet.create({
    hero: {
        alignItems: 'center',
        gap: spacing.sm,
        paddingTop: spacing.md,
        paddingBottom: spacing.sm,
    },

    welcome: {
        fontSize: 14,
        lineHeight: 20,
        fontWeight: '500',
        textAlign: 'center',
    },

    title: {
        fontSize: 22,
        lineHeight: 30,
        fontWeight: '700',
        textAlign: 'center',
        letterSpacing: -0.7,
    },

    feature: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingVertical: 14,
    },

    featureIcon: {
        width: 52,
        height: 52,
        borderRadius: radius.md,
        backgroundColor: colors.primaryMuted,
        alignItems: 'center',
        justifyContent: 'center',
    },

    details: {
        flex: 1,
        gap: spacing.xs,
    },

    featureTitle: {
        fontSize: 14,
        lineHeight: 20,
        fontWeight: '600',
    },

    description: {
        fontSize: 12,
        lineHeight: 18,
        fontWeight: '400',
    },
});