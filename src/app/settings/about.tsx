import {
    View,
    StyleSheet,
    Pressable,
    Linking,
    Alert,
} from 'react-native';

import { useRouter } from 'expo-router';

import {
    ArrowLeft,
    Bike,
    CodeXml,
    FileText,
} from 'lucide-react-native';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';

import {
    SettingsRow,
} from '@/components/settings/SettingsRow';

import {
    applicationConfig,
} from '@/config/application';

import { colors, spacing, radius } from '@/theme';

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
            {/* Header */}
            <View style={styles.header}>
                <Pressable
                    style={styles.iconButton}
                    onPress={() => router.back()}
                    accessibilityRole="button"
                    accessibilityLabel="Go back"
                >
                    <ArrowLeft
                        size={24}
                        color={colors.text}
                    />
                </Pressable>

                <AppText
                    variant="h1"
                    style={styles.flex}
                >
                    About
                </AppText>
            </View>

            {/* Application identity */}
            <View style={styles.hero}>
                <View style={styles.appIcon}>
                    <Bike
                        size={48}
                        color={colors.primary}
                        strokeWidth={1.5}
                    />
                </View>

                <AppText
                    variant="h1"
                    style={styles.centered}
                >
                    {applicationConfig.name}
                </AppText>

                <AppText
                    color={colors.textSecondary}
                >
                    Version {applicationConfig.version}
                </AppText>
            </View>

            {/* Application information */}
            <Card style={styles.card}>
                <AppText
                    color={colors.textSecondary}
                >
                    {applicationConfig.description}
                </AppText>

                <View style={styles.divider} />

                {applicationConfig.repositoryUrl && (
                    <>
                        <SettingsRow
                            title="Source code"
                            icon={CodeXml}
                            external
                            onPress={() =>
                                openExternalLink(
                                    applicationConfig.repositoryUrl,
                                )
                            }
                        />

                        <View style={styles.divider} />
                    </>
                )}

                <SettingsRow
                    title="Licenses"
                    description="Application and third-party licenses"
                    icon={FileText}
                    onPress={() =>
                        router.push('/settings/licenses')
                    }
                />
            </Card>
        </Screen>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },

    iconButton: {
        width: 36,
        height: 48,
        alignItems: 'flex-start',
        justifyContent: 'center',
    },

    flex: {
        flex: 1,
    },

    hero: {
        alignItems: 'center',
        paddingVertical: spacing.xl,
        gap: spacing.sm,
    },

    appIcon: {
        width: 88,
        height: 88,
        borderRadius: radius.xl,
        backgroundColor: colors.primaryMuted,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.md,
    },

    centered: {
        textAlign: 'center',
    },

    card: {
        gap: spacing.sm,
    },

    divider: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: colors.divider,
        marginVertical: spacing.xs,
    },
});