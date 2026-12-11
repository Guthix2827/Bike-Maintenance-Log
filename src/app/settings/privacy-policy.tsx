import { Fragment } from 'react';

import {
    View,
    StyleSheet,
} from 'react-native';

import { useRouter } from 'expo-router';

import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { Divider } from '@/components/ui/Divider';

import {
    typography,
    colors,
    spacing,
} from '@/theme';

const POLICY_SECTIONS = [
    {
        title: '1. Information collection',
        content:
            'The application stores the bicycle information, maintenance records, mileage, expenses and preferences that you enter.',
    },
    {
        title: '2. Local data storage',
        content:
            'Application records are stored locally on your device. The core functionality of the application does not require an internet connection or a user account.',
    },
    {
        title: '3. Data sharing',
        content:
            'Expense reports are generated locally on your device. You decide whether to export or share these reports with other applications or recipients.',
    },
    {
        title: '4. Backup and restore',
        content:
            'Application-managed backup and restore functionality is not currently available. Your device operating system may provide its own backup functionality.',
    },
    {
        title: '5. Data retention and deletion',
        content:
            'Your records remain on your device until they are deleted. Clearing application data or uninstalling the application may permanently remove locally stored records. Exported files and device backups may remain separately.',
    },
    {
        title: '6. Changes to this policy',
        content:
            'This privacy policy may be updated as application features and data handling practices change. The latest version will be available within the application.',
    },
    {
        title: '7. Contact information',
        content:
            'Developer contact information will be provided before the public release of the application.',
    },
] as const;

export default function PrivacyPolicyScreen() {
    const router = useRouter();

    return (
        <Screen>
            <ScreenHeader
                title="Privacy policy"
                variant="secondary"
                onBack={() => router.back()}
            />

            <Card style={styles.card}>
                <View style={styles.introduction}>
                    <AppText variant="h3">
                        Bike Maintenance Log
                    </AppText>

                    <AppText
                        color={colors.textSecondary}
                        style={styles.updatedDate}
                    >
                        Last updated: 11 December 2026
                    </AppText>

                    <AppText
                        color={colors.textSecondary}
                        style={styles.paragraph}
                    >
                        Bike Maintenance Log is designed
                        to help you manage your bicycle
                        maintenance and expenses while
                        keeping your data under your control.
                    </AppText>
                </View>

                {POLICY_SECTIONS.map((section) => (
                    <Fragment key={section.title}>
                        <Divider />

                        <View style={styles.section}>
                            <AppText
                                accessibilityRole="header"
                                style={styles.sectionTitle}
                            >
                                {section.title}
                            </AppText>

                            <AppText
                                color={colors.textSecondary}
                                style={styles.paragraph}
                            >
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
    card: {
        paddingTop: 18,
        paddingBottom: spacing.xs,
        gap: 0,
    },

    introduction: {
        paddingBottom: spacing.lg,
    },

    updatedDate: {
        fontSize: typography.captionCompact.fontSize,
        lineHeight: typography.captionCompact.lineHeight,
        marginTop: spacing.sm,
        marginBottom: spacing.lg,
        includeFontPadding: false,
    },

    section: {
        paddingVertical: spacing.lg,
        gap: spacing.sm,
    },

    sectionTitle: {
        ...typography.bodySemibold,
        includeFontPadding: false,
    },

    paragraph: {
        ...typography.bodySmall,
        includeFontPadding: false,
    },
});