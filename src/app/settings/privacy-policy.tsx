import { useLocalization as useUiLocalization } from '@/localization';
import { Fragment } from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { Divider } from '@/components/ui/Divider';
import { typography, colors, spacing } from '@/theme';

export default function PrivacyPolicyScreen() {
    const { t: localize } = useUiLocalization();
    const POLICY_SECTIONS = [
        { title: localize('review.privacy_1_title'), content: localize('review.privacy_1_content') },
        { title: localize('review.privacy_2_title'), content: localize('review.privacy_2_content') },
        { title: localize('review.privacy_3_title'), content: localize('review.privacy_3_content') },
        { title: localize('review.privacy_4_title'), content: localize('review.privacy_4_content') },
        { title: localize('review.privacy_5_title'), content: localize('review.privacy_5_content') },
        { title: localize('review.privacy_6_title'), content: localize('review.privacy_6_content') },
        { title: localize('review.privacy_7_title'), content: localize('review.privacy_7_content') },
    ];
    const router = useRouter();

    return (
        <Screen>
            <ScreenHeader title={localize('ui.privacy_policy')} variant="secondary" onBack={() => router.back()} />
            <Card style={styles.card}>
                <View style={styles.introduction}>
                    <AppText variant="h3">Bike Maintenance Log</AppText>
                    <AppText color={colors.textSecondary} style={styles.updatedDate}>
                        {localize('review.privacy_updated')}
                    </AppText>
                    <AppText color={colors.textSecondary} style={styles.paragraph}>
                        {localize('review.privacy_intro')}
                    </AppText>
                </View>
                {POLICY_SECTIONS.map(section => (
                    <Fragment key={section.title}>
                        <Divider />
                        <View style={styles.section}>
                            <AppText accessibilityRole="header" style={styles.sectionTitle}>
                                {section.title}
                            </AppText>
                            <AppText color={colors.textSecondary} style={styles.paragraph}>
                                {section.content}
                            </AppText>
                        </View>
                    </Fragment>
                ))}
            </Card>
        </Screen>
    );
}

const styles = StyleSheet.create({
    card: { paddingTop: 18, paddingBottom: spacing.xs, gap: 0 },
    introduction: { paddingBottom: spacing.lg },
    updatedDate: {
        fontSize: typography.captionCompact.fontSize,
        lineHeight: typography.captionCompact.lineHeight,
        marginTop: spacing.sm,
        marginBottom: spacing.lg,
        includeFontPadding: false,
    },
    section: { paddingVertical: spacing.lg, gap: spacing.sm },
    sectionTitle: { ...typography.bodySemibold, includeFontPadding: false },
    paragraph: { ...typography.bodySmall, includeFontPadding: false },
});
