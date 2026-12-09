import {
    View,
    StyleSheet,
    Pressable,
    Linking,
    Alert,
} from 'react-native';

import {
    useLocalSearchParams,
    useRouter,
} from 'expo-router';

import {
    ArrowLeft,
    FileText,
    CodeXml,
    Info,
} from 'lucide-react-native';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { InfoRow } from '@/components/ui/InfoRow';

import {
    SettingsRow,
} from '@/components/settings/SettingsRow';

import {
    getLicenseById,
} from '@/config/licenses';

import { colors, spacing, radius } from '@/theme';

export default function LicenseDetailsScreen() {
    const router = useRouter();

    const { id } = useLocalSearchParams<{
        id: string;
    }>();

    const license = getLicenseById(id);

    const openExternalLink = async (url: string) => {
        try {
            await Linking.openURL(url);
        } catch {
            Alert.alert(
                'Unable to open link',
                'Please try again later.',
            );
        }
    };

    if (!license) {
        return (
            <Screen>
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
                        License not found
                    </AppText>
                </View>

                <Card>
                    <AppText color={colors.textSecondary}>
                        The requested license could not
                        be found.
                    </AppText>
                </Card>
            </Screen>
        );
    }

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
                    License details
                </AppText>
            </View>

            {/* Package information */}
            <Card style={styles.card}>
                <View style={styles.packageHeader}>
                    <View style={styles.packageIcon}>
                        <FileText
                            size={28}
                            color={colors.primary}
                        />
                    </View>

                    <View style={styles.flex}>
                        <AppText variant="h2">
                            {license.name}
                        </AppText>

                        <AppText
                            variant="caption"
                            color={colors.textSecondary}
                        >
                            {license.license}
                        </AppText>
                    </View>
                </View>

                <View style={styles.divider} />

                <InfoRow
                    label="Version"
                    value={license.version}
                />

                <InfoRow
                    label="License"
                    value={license.license}
                />

                {license.repositoryUrl && (
                    <>
                        <View style={styles.divider} />

                        <SettingsRow
                            title="Source code"
                            icon={CodeXml}
                            external
                            onPress={() =>
                                openExternalLink(
                                    license.repositoryUrl!,
                                )
                            }
                        />
                    </>
                )}
            </Card>

            {/* License files */}
            {license.files.length > 0 ? (
                <View style={styles.section}>
                    <AppText variant="h3">
                        License and notices
                    </AppText>

                    {license.files.map((file, index) => (
                        <Card
                            key={`${file.filename}-${index}`}
                            style={styles.card}
                        >
                            <AppText variant="label">
                                {file.filename}
                            </AppText>

                            <View style={styles.divider} />

                            <AppText
                                style={styles.licenseText}
                                selectable
                            >
                                {file.text}
                            </AppText>
                        </Card>
                    ))}
                </View>
            ) : (
                <Card style={styles.notice}>
                    <Info
                        size={20}
                        color={colors.warning}
                    />

                    <AppText
                        style={styles.flex}
                        color={colors.textSecondary}
                    >
                        The original license text was not
                        found in the installed package.
                        Refer to the package's official
                        repository for licensing information.
                    </AppText>
                </Card>
            )}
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

    section: {
        gap: spacing.md,
    },

    card: {
        gap: spacing.sm,
    },

    packageHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },

    packageIcon: {
        width: 56,
        height: 56,
        borderRadius: radius.md,
        backgroundColor: colors.primaryMuted,
        alignItems: 'center',
        justifyContent: 'center',
    },

    divider: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: colors.divider,
        marginVertical: spacing.xs,
    },

    licenseText: {
        fontSize: 13,
        lineHeight: 21,
        color: colors.textSecondary,
    },

    notice: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: spacing.md,
    },
});