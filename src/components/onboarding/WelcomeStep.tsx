import { Fragment } from 'react';
import { View, StyleSheet } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';
import { Card } from '@/components/ui/Card';
import { Divider } from '@/components/ui/Divider';
import { typography, colors, spacing, radius } from '@/theme';
import { useLocalization } from '@/localization';

const features = [
    { id: 'feature1', icon: 'settings' },
    { id: 'feature2', icon: 'maintenance' },
    { id: 'feature3', icon: 'calculator' },
    { id: 'feature4', icon: 'mobile' },
] as const;

export function WelcomeStep() {
    const { t: localize, direction } = useLocalization();
    return (
        <>
            <View style={styles.hero}>
                <AppText color={colors.textSecondary} style={styles.welcome}>
                    {localize('onboarding.welcome.subtitle')}
                </AppText>
                <AppText variant="h1" accessibilityRole="header" color={colors.textStrong} style={styles.title}>
                    {localize('onboarding.welcome.title')}
                </AppText>
            </View>
            <Card>
                {features.map((feature, index) => (
                    <Fragment key={feature.id}>
                        {index > 0 && <Divider />}
                        <View style={[styles.feature, { direction }]}>
                            <View style={styles.featureIcon}>
                                <AppIcon name={feature.icon} size={34} color={colors.primary} />
                            </View>
                            <View style={styles.details}>
                                <AppText style={styles.featureTitle}>
                                    {localize(`onboarding.welcome.${feature.id}.title`)}
                                </AppText>
                                <AppText color={colors.textSecondary} style={styles.description}>
                                    {localize(`onboarding.welcome.${feature.id}.description`)}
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
    hero: { alignItems: 'center', gap: spacing.sm, paddingTop: spacing.md, paddingBottom: spacing.sm },
    welcome: { ...typography.bodyMedium, textAlign: 'center' },
    title: { fontSize: 22, lineHeight: 30, fontWeight: '700', textAlign: 'center', letterSpacing: -0.7 },
    feature: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.mdPlus },
    featureIcon: {
        width: 52,
        height: 52,
        borderRadius: radius.md,
        backgroundColor: colors.primaryMuted,
        alignItems: 'center',
        justifyContent: 'center',
    },
    details: { flex: 1, gap: spacing.xs },
    featureTitle: { ...typography.bodySemibold },
    description: { ...typography.captionCompact },
});
