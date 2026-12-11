import {
    View,
    StyleSheet,
    Linking,
    Alert,
} from 'react-native';

import { useRouter } from 'expo-router';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { Divider } from '@/components/ui/Divider';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SectionHeader } from '@/components/ui/SectionHeader';

import {
    SettingsRow,
} from '@/components/settings/SettingsRow';

import {
    applicationConfig,
} from '@/config/application';

import {
    typography,
    colors,
    spacing,
} from '@/theme';

export default function AboutScreen() {
    const router = useRouter();

    const openExternalLink = async (
        url: string,
    ) => {
        try {
            await Linking.openURL(url);
        } catch {
            Alert.alert(
                'Unable to open link',
                'Please try again later.',
            );
        }
    };

    return (
        <Screen>
            <ScreenHeader
                title="About"
                variant="secondary"
                onBack={() => router.back()}
            />

            {/* Application identity */}

            <Card style={styles.identityCard}>
                <View style={styles.identity}>
                    <AppText
                        accessibilityRole="header"
                        style={styles.appName}
                    >
                        {applicationConfig.name}
                    </AppText>

                    <AppText
                        color={colors.textSecondary}
                        style={styles.version}
                    >
                        Version {applicationConfig.version}
                    </AppText>
                </View>

                <Divider />

                <AppText
                    color={colors.textSecondary}
                    style={styles.description}
                >
                    {applicationConfig.description}
                </AppText>
            </Card>

            {/* Application information */}

            <View style={styles.section}>
                <SectionHeader
                    title="Application information"
                />

                <Card style={styles.informationCard}>
                    {!!applicationConfig.repositoryUrl && (
                        <>
                            <SettingsRow
                                title="Source code"
                                icon="code"
                                external
                                onPress={() =>
                                    openExternalLink(
                                        applicationConfig.repositoryUrl,
                                    )
                                }
                            />

                            <Divider />
                        </>
                    )}

                    <SettingsRow
                        title="Licenses"
                        description="Application and third-party licenses"
                        icon="document"
                        onPress={() =>
                            router.push('/settings/licenses')
                        }
                    />
                </Card>
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    identityCard: {
        paddingVertical: 18,
        gap: spacing.lg,
    },

    identity: {
        gap: spacing.sm,
    },

    appName: {
        fontSize: 22,
        lineHeight: 30,
        fontWeight: '600',
        letterSpacing: -0.7,
        includeFontPadding: false,
    },

    version: {
        fontSize: typography.captionCompact.fontSize,
        lineHeight: typography.captionCompact.lineHeight,
        includeFontPadding: false,
    },

    description: {
        fontSize: typography.bodySmall.fontSize,
        lineHeight: typography.bodySmall.lineHeight,
        includeFontPadding: false,
    },

    section: {
        gap: spacing.md,
    },

    informationCard: {
        paddingVertical: 0,
        gap: 0,
    },
});