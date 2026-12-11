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

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';
import { Divider } from '@/components/ui/Divider';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SectionHeader } from '@/components/ui/SectionHeader';

import { getLicenseById } from '@/config/licenses';

import { useLocalization } from '@/localization';

import {
    layout,
    typography,
    colors,
    spacing,
    radius,
} from '@/theme';

export default function LicenseDetailsScreen() {
    const router = useRouter();
    const { direction } = useLocalization();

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
                <ScreenHeader
                    title="License not found"
                    variant="secondary"
                    onBack={() => router.back()}
                />

                <Card style={styles.notice}>
                    <AppIcon
                        name="error"
                        size={26}
                        color={colors.warningText}
                    />

                    <AppText
                        color={colors.textSecondary}
                        style={styles.noticeText}
                    >
                        The requested license could not
                        be found.
                    </AppText>
                </Card>
            </Screen>
        );
    }

    const repositoryUrl = license.repositoryUrl;

    return (
        <Screen>
            <ScreenHeader
                title="License details"
                variant="secondary"
                onBack={() => router.back()}
            />

            {/* Package information */}

            <Card style={styles.packageCard}>
                <View
                    style={[
                        styles.packageHeader,
                        { direction },
                    ]}
                >
                    <View style={styles.packageIcon}>
                        <AppIcon
                            name="document"
                            size={42}
                            color={colors.primary}
                        />
                    </View>

                    <View style={styles.packageDetails}>
                        <AppText style={styles.packageName} accessibilityRole="header">
                            {license.name}
                        </AppText>

                        <AppText
                            color={colors.textSecondary}
                            style={styles.packageSubtitle}
                        >
                            {license.license}
                        </AppText>
                    </View>
                </View>

                <Divider />

                <View style={styles.metadata}>
                    <View
                        accessible
                        accessibilityLabel={`Version: ${license.version}`}
                        style={styles.infoRow}
                    >
                        <AppText style={styles.infoLabel}>
                            Version
                        </AppText>

                        <AppText style={styles.infoValue}>
                            {license.version}
                        </AppText>
                    </View>

                    <View
                        accessible
                        accessibilityLabel={`License: ${license.license}`}
                        style={styles.infoRow}
                    >
                        <AppText style={styles.infoLabel}>
                            License
                        </AppText>

                        <AppText style={styles.infoValue}>
                            {license.license}
                        </AppText>
                    </View>
                </View>

                {!!repositoryUrl && (
                    <>
                        <Divider />

                        <Pressable
                            accessibilityHint="Opens an external link"
                            accessibilityRole="link"
                            accessibilityLabel="Source code"
                            onPress={() =>
                                openExternalLink(repositoryUrl)
                            }
                            style={({ pressed }) => [
                                styles.sourceRow,
                                { direction },
                                pressed && styles.pressed,
                            ]}
                        >
                            <View style={styles.sourceIcon}>
                                <AppIcon
                                    name="code"
                                    size={30}
                                    color={colors.primary}
                                />
                            </View>

                            <AppText style={styles.sourceLabel}>
                                Source code
                            </AppText>

                            <AppIcon
                                name="externalLink"
                                size={18}
                                color={colors.textSecondary}
                            />
                        </Pressable>
                    </>
                )}
            </Card>

            {/* License files */}

            {license.files.length > 0 ? (
                <View style={styles.section}>
                    <SectionHeader
                        title="License and notices"
                    />

                    {license.files.map((file, index) => (
                        <Card
                            key={`${file.filename}-${index}`}
                            style={styles.licenseCard}
                        >
                            <AppText style={styles.filename} accessibilityRole="header">
                                {file.filename}
                            </AppText>

                            <Divider />

                            <AppText
                                color={colors.textSecondary}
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
                    <AppIcon
                        name="error"
                        size={26}
                        color={colors.warningText}
                    />

                    <View style={styles.noticeDetails}>
                        <AppText style={styles.noticeTitle} accessibilityRole="header">
                            License text unavailable
                        </AppText>

                        <AppText
                            color={colors.textSecondary}
                            style={styles.noticeText}
                        >
                            The original license text was not
                            found in the installed package.
                            Refer to the package's official
                            repository for licensing information.
                        </AppText>
                    </View>
                </Card>
            )}
        </Screen>
    );
}

const styles = StyleSheet.create({
    packageCard: {
        gap: spacing.mdPlus,
    },

    packageHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },

    packageIcon: {
        width: 60,
        height: 60,
        flexShrink: 0,

        borderRadius: radius.md,
        backgroundColor: colors.primaryMuted,

        alignItems: 'center',
        justifyContent: 'center',
    },

    packageDetails: {
        flex: 1,
        minWidth: 0,
        gap: spacing.xsPlus,
    },

    packageName: {
        ...typography.cardTitle,
        includeFontPadding: false,
    },

    packageSubtitle: {
        fontSize: typography.captionCompact.fontSize,
        lineHeight: typography.captionCompact.lineHeight,
        includeFontPadding: false,
    },

    metadata: {
        gap: spacing.md,
    },

    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.md,
    },

    infoLabel: {
        fontSize: typography.bodyCompact.fontSize,
        lineHeight: typography.bodyCompact.lineHeight,
        includeFontPadding: false,
    },

    infoValue: {
        flexShrink: 1,
        fontSize: typography.bodyCompact.fontSize,
        lineHeight: typography.bodyCompact.lineHeight,
        textAlign: 'auto',
        includeFontPadding: false,
    },

    sourceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        minHeight: layout.minTouchTarget,
    },

    sourceIcon: {
        width: 44,
        height: 44,
        flexShrink: 0,

        borderRadius: radius.md,
        backgroundColor: colors.primaryMuted,

        alignItems: 'center',
        justifyContent: 'center',
    },

    sourceLabel: {
        flex: 1,
        ...typography.bodyMedium,
        includeFontPadding: false,
    },

    section: {
        gap: spacing.md,
    },

    licenseCard: {
        paddingVertical: 18,
        gap: spacing.mdPlus,
    },

    filename: {
        ...typography.bodySemibold,
        includeFontPadding: false,
    },

    licenseText: {
        ...typography.bodySmall,
        includeFontPadding: false,
        textAlign: 'left',
        writingDirection: 'auto',
    },

    notice: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: spacing.md,
    },

    noticeDetails: {
        flex: 1,
        minWidth: 0,
        gap: spacing.sm,
    },

    noticeTitle: {
        ...typography.bodySemibold,
        includeFontPadding: false,
    },

    noticeText: {
        flexShrink: 1,
        fontSize: typography.bodySmall.fontSize,
        lineHeight: typography.bodySmall.lineHeight,
        includeFontPadding: false,
    },

    pressed: {
        opacity: 0.7,
    },
});