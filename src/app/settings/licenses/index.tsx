import { useMemo, useState } from 'react';

import {
    View,
    StyleSheet,
    Pressable,
    FlatList,
} from 'react-native';

import { useRouter } from 'expo-router';

import {
    ArrowLeft,
    FileText,
    Package,
    Search,
} from 'lucide-react-native';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { FormField } from '@/components/ui/FormField';

import {
    SettingsRow,
} from '@/components/settings/SettingsRow';

import {
    licenseRegistry,
} from '@/config/licenses';

import { colors, spacing } from '@/theme';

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
                dependency.name.toLowerCase().includes(query) ||
                dependency.license.toLowerCase().includes(query) ||
                dependency.version.toLowerCase().includes(query),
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
                    Licenses
                </AppText>
            </View>

            <FlatList
                style={styles.flex}
                data={dependencies}
                keyExtractor={(item) => item.id}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                initialNumToRender={12}
                contentContainerStyle={styles.listContent}
                ListHeaderComponent={
                    <View style={styles.listHeader}>
                        {/* Application license */}
                        <View style={styles.section}>
                            <AppText
                                variant="caption"
                                color={colors.textSecondary}
                            >
                                Application license
                            </AppText>

                            <Card style={styles.card}>
                                <SettingsRow
                                    title={
                                        licenseRegistry.application.name
                                    }
                                    description={
                                        licenseRegistry.application.license
                                    }
                                    icon={FileText}
                                    onPress={() =>
                                        openLicense(
                                            licenseRegistry.application.id,
                                        )
                                    }
                                />
                            </Card>
                        </View>

                        {/* Third-party licenses */}
                        <View style={styles.section}>
                            <AppText variant="h3">
                                Third-party software
                            </AppText>

                            <AppText
                                color={colors.textSecondary}
                            >
                                License information for application
                                dependencies.
                            </AppText>

                            <FormField
                                label="Search libraries"
                                placeholder="Package name or license"
                                value={search}
                                onChangeText={setSearch}
                                autoCapitalize="none"
                                autoCorrect={false}
                                returnKeyType="search"
                            />

                            <AppText
                                variant="caption"
                                color={colors.textSecondary}
                            >
                                {dependencies.length} of{' '}
                                {licenseRegistry.dependencies.length}
                                {' '}packages
                            </AppText>
                        </View>
                    </View>
                }
                renderItem={({ item }) => (
                    <Card style={styles.card}>
                        <SettingsRow
                            title={item.name}
                            description={
                                `${item.version} · ${item.license}`
                            }
                            icon={Package}
                            onPress={() =>
                                openLicense(item.id)
                            }
                        />
                    </Card>
                )}
                ItemSeparatorComponent={() => (
                    <View style={styles.separator} />
                )}
                ListEmptyComponent={
                    <Card style={styles.empty}>
                        <Search
                            size={32}
                            color={colors.textMuted}
                        />

                        <AppText variant="h3">
                            No packages found
                        </AppText>

                        <AppText
                            color={colors.textSecondary}
                            style={styles.centered}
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

    listContent: {
        paddingBottom: spacing.xl,
    },

    listHeader: {
        gap: spacing.xl,
        marginBottom: spacing.md,
    },

    section: {
        gap: spacing.sm,
    },

    card: {
        paddingVertical: spacing.xs,
    },

    separator: {
        height: spacing.sm,
    },

    empty: {
        alignItems: 'center',
        gap: spacing.md,
        paddingVertical: spacing.xl,
    },

    centered: {
        textAlign: 'center',
    },
});