import { useMemo, useState } from 'react';

import {
    View,
    StyleSheet,
    FlatList,
} from 'react-native';

import { useRouter } from 'expo-router';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { SearchField } from '@/components/ui/SearchField';
import { Divider } from '@/components/ui/Divider';

import {
    SettingsRow,
} from '@/components/settings/SettingsRow';

import {
    licenseRegistry,
} from '@/config/licenses';

import {
    typography,
    colors,
    spacing,
    radius,
} from '@/theme';

export default function LicensesScreen() {
    const router = useRouter();

    const [search, setSearch] = useState('');

    const dependencies = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) {
            return licenseRegistry.dependencies;
        }

        return licenseRegistry.dependencies.filter(
            (dependency) =>
                dependency.name
                    .toLowerCase()
                    .includes(query) ||
                dependency.license
                    .toLowerCase()
                    .includes(query) ||
                dependency.version
                    .toLowerCase()
                    .includes(query),
        );
    }, [search]);

    const openLicense = (id: string) => {
        router.push({
            pathname: '/settings/licenses/[id]',
            params: { id },
        });
    };

    return (
        <Screen scroll={false}>
            <ScreenHeader
                title="Licenses"
                variant="secondary"
                onBack={() => router.back()}
            />

            <FlatList
                style={styles.list}
                data={dependencies}
                keyExtractor={(item) => item.id}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                initialNumToRender={12}
                contentContainerStyle={
                    styles.listContent
                }
                ListHeaderComponent={
                    <View style={styles.listHeader}>
                        {/* Application license */}

                        <View style={styles.section}>
                            <SectionHeader
                                title="Application license"
                            />

                            <AppText
                                color={colors.textSecondary}
                                style={styles.description}
                            >
                                Licensing terms for Bike
                                Maintenance Log itself.
                            </AppText>

                            <Card
                                style={styles.applicationCard}
                            >
                                <SettingsRow
                                    title={
                                        licenseRegistry
                                            .application.name
                                    }
                                    description="Application license"
                                    icon="document"
                                    onPress={() =>
                                        openLicense(
                                            licenseRegistry
                                                .application.id,
                                        )
                                    }
                                />
                            </Card>
                        </View>

                        {/* Third-party software */}

                        <View style={styles.section}>
                            <SectionHeader
                                title="Third-party software"
                            />

                            <AppText
                                color={colors.textSecondary}
                                style={styles.description}
                            >
                                This application is built using
                                third-party libraries and software
                                packages. The licenses listed below
                                apply to those individual components
                                and are separate from the
                                application's own license.
                            </AppText>

                            <SearchField
                                label="Search libraries"
                                placeholder="Package name or license"
                                value={search}
                                onChangeText={setSearch}
                            />

                            <AppText
                                color={colors.textSecondary}
                                style={styles.packageCount}
                                accessibilityLiveRegion="polite"
                            >
                                {dependencies.length} of{' '}
                                {
                                    licenseRegistry
                                        .dependencies.length
                                }{' '}
                                packages
                            </AppText>
                        </View>
                    </View>
                }
                renderItem={({ item, index }) => {
                    const first = index === 0;

                    const last =
                        index === dependencies.length - 1;

                    return (
                        <View
                            style={[
                                styles.packageRow,
                                first && styles.firstRow,
                                last && styles.lastRow,
                            ]}
                        >
                            <SettingsRow
                                title={item.name}
                                description={
                                    `${item.version} · ${item.license}`
                                }
                                icon="package"
                                compact
                                onPress={() =>
                                    openLicense(item.id)
                                }
                            />
                        </View>
                    );
                }}
                ItemSeparatorComponent={() => (
                    <View style={styles.separator}>
                        <Divider />
                    </View>
                )}
                ListEmptyComponent={
                    <Card style={styles.empty}>
                        <View style={styles.emptyIcon}>
                            <AppIcon
                                name="search"
                                size={36}
                                color={colors.textSecondary}
                            />
                        </View>

                        <AppText
                            accessibilityRole="header"
                            style={styles.emptyTitle}
                        >
                            No packages found
                        </AppText>

                        <AppText
                            color={colors.textSecondary}
                            style={styles.emptyDescription}
                        >
                            Try a different package name
                            or license.
                        </AppText>
                    </Card>
                }
            />
        </Screen>
    );
}

const styles = StyleSheet.create({
    list: {
        flex: 1,
    },

    listContent: {
        paddingBottom: spacing.xl,
    },

    listHeader: {
        gap: 22,
        marginBottom: spacing.smPlus,
    },

    section: {
        gap: spacing.md,
    },

    description: {
        fontSize: 13,
        lineHeight: 20,
        includeFontPadding: false,
    },

    applicationCard: {
        paddingVertical: 0,
    },

    packageCount: {
        fontSize: typography.captionCompact.fontSize,
        lineHeight: typography.captionCompact.lineHeight,
        includeFontPadding: false,
    },

    packageRow: {
        backgroundColor: colors.surface,
        paddingHorizontal: spacing.mdPlus,
    },

    firstRow: {
        borderTopStartRadius: radius.lg,
        borderTopEndRadius: radius.lg,
        paddingTop: spacing.xxs,
    },

    lastRow: {
        borderBottomStartRadius: radius.lg,
        borderBottomEndRadius: radius.lg,
        paddingBottom: spacing.xxs,
    },

    separator: {
        backgroundColor: colors.surface,
        paddingHorizontal: spacing.mdPlus,
    },

    empty: {
        alignItems: 'center',
        paddingVertical: 28,
        gap: spacing.sm,
    },

    emptyIcon: {
        width: 64,
        height: 64,
        borderRadius: radius.lg,
        backgroundColor: colors.inputBackground,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.xsPlus,
    },

    emptyTitle: {
        ...typography.cardTitle,
        textAlign: 'center',
        includeFontPadding: false,
    },

    emptyDescription: {
        fontSize: 13,
        lineHeight: 20,
        textAlign: 'center',
        includeFontPadding: false,
    },
});