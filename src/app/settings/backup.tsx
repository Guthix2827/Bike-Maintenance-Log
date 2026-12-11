import {useEffect, useRef, useState} from 'react';

import {
    View,
    StyleSheet,
    Alert,
    Platform, BackHandler,
} from 'react-native';

import { useRouter } from 'expo-router';

import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppButton } from '@/components/ui/AppButton';

import { useLocalization } from '@/localization';

import {
    exportBackup,
} from '@/backup/services/backupExportService';

import {
    colors,
    typography,
    spacing,
    radius,
} from '@/theme';

import {
    BackupPreviewCard,
} from '@/components/backup/BackupPreviewCard';

import {
    prepareBackupImport,
    restorePreparedBackup,
    BackupImportError,
} from '@/backup/services/backupImportService';

import {
    BackupValidationError,
} from '@/backup/validation/backupValidationError';

import type {
    PreparedBackup,
} from '@/backup/types/backup';

import {
    useAppReload,
} from '@/context/AppReloadContext';

import {
    useSettings,
} from '@/context/SettingsContext';

import {
    useGarage,
} from '@/context/GarageContext';

import {
    useExpenses,
} from '@/context/ExpenseContext';

export default function BackupSettingsScreen() {
    const router = useRouter();
    const { direction } = useLocalization();
    const [isExporting, setIsExporting] = useState(false);
    const exportLock = useRef(false);
    const exportSupported = Platform.OS === 'android';

    const { reloadApplication } = useAppReload();
    const { isSaving: isSavingSettings } = useSettings();
    const { isSaving: isSavingGarage } = useGarage();
    const { isSaving: isSavingExpenses } = useExpenses();
    const [isRestoring, setIsRestoring] = useState(false);

    const [isPreparingImport, setIsPreparingImport] = useState(false);
    const [preparedBackup, setPreparedBackup] = useState<PreparedBackup | null>(null);
    const importLock = useRef(false);
    const isBusy = isExporting || isPreparingImport || isRestoring;

    const importSupported = Platform.OS === 'android' || Platform.OS === 'ios';

    const restoreLock = useRef(false);
    const confirmationLock = useRef(false);

    const isApplicationSaving =
        isSavingSettings ||
        isSavingGarage ||
        isSavingExpenses;

    useEffect(() => {
        const subscription =
            BackHandler.addEventListener(
                'hardwareBackPress',
                () => {
                    if (
                        exportLock.current ||
                        importLock.current
                    ) {
                        return true;
                    } else if (preparedBackup) {
                        setPreparedBackup(null);

                        return true;
                    } else if (
                        exportLock.current ||
                        importLock.current ||
                        restoreLock.current ||
                        confirmationLock.current
                    ) {
                        return true;
                    }
                    return false;
                },
            );

        return () => subscription.remove();
    }, [preparedBackup]);

    const handleExport = async () => {
        if (exportLock.current || importLock.current || !exportSupported) {
            return;
        }

        exportLock.current = true;

        setIsExporting(true);

        try {
            const result =
                await exportBackup();

            if (result === 'saved') {
                Alert.alert(
                    'Backup saved',
                    'Your application data has been exported successfully.',
                );
            }
        } catch (error) {
            console.warn(
                'Backup export failed:',
                error,
            );

            Alert.alert(
                'Unable to export backup',
                'Your backup could not be saved. Please try again.',
            );
        } finally {
            exportLock.current = false;

            setIsExporting(false);
        }
    };

    const handleSelectBackup = async () => {
        if (importLock.current || exportLock.current || !importSupported) {
            return;
        }

        importLock.current = true;
        setIsPreparingImport(true);

        try {
            const result = await prepareBackupImport();

            if (result.status === 'ready') {
                setPreparedBackup(result.backup);
            }
        } catch (error) {
            if (error instanceof BackupValidationError) {
                Alert.alert(
                    'Invalid backup',
                    error.message,
                );

                return;
            }

            if (error instanceof BackupImportError) {
                Alert.alert(
                    'Unable to import backup',
                    error.message,
                );

                return;
            }

            Alert.alert(
                'Unable to import backup',
                'The selected backup could not be opened. Please try again.',
            );
        } finally {
            importLock.current = false;
            setIsPreparingImport(false);
        }
    };

    const handleRestore = (
        backup: PreparedBackup,
    ) => {
        if (
            restoreLock.current ||
            exportLock.current ||
            importLock.current ||
            isApplicationSaving
        ) {
            return;
        }

        restoreLock.current = true;

        setIsRestoring(true);

        try {
            restorePreparedBackup(backup);
        } catch {
            restoreLock.current = false;

            setIsRestoring(false);

            Alert.alert(
                'Unable to restore backup',
                'Your backup could not be restored. Your existing data has not been replaced.',
            );

            return;
        }

        // The database transaction has committed.
        // Discard the temporary backup and reload
        // all application providers.

        setPreparedBackup(null);

        reloadApplication();
    };

    const confirmRestore = () => {
        if (
            !preparedBackup ||
            restoreLock.current ||
            confirmationLock.current ||
            isBusy ||
            isApplicationSaving
        ) {
            return;
        }

        const backup = preparedBackup;

        confirmationLock.current = true;

        Alert.alert(
            'Restore backup?',
            'This will permanently replace your current bicycle, maintenance history, expenses and application settings. This action cannot be undone.',
            [
                {
                    text: 'Cancel',
                    style: 'cancel',
                    onPress: () => {
                        confirmationLock.current = false;
                    },
                },
                {
                    text: 'Restore',
                    style: 'destructive',
                    onPress: () => {
                        confirmationLock.current = false;

                        handleRestore(backup);
                    },
                },
            ],
            {
                cancelable: true,

                onDismiss: () => {
                    confirmationLock.current = false;
                },
            },
        );
    };

    if (preparedBackup) {
        return (
            <Screen
                key="backup-preview"
                footer={
                    <AppButton
                        title={
                            isRestoring
                                ? 'Restoring...'
                                : 'Restore backup'
                        }
                        icon="restore"
                        variant="destructive"
                        loading={isRestoring}
                        disabled={
                            isBusy ||
                            isApplicationSaving
                        }
                        onPress={confirmRestore}
                    />
                }
            >
                <ScreenHeader
                    title="Restore backup"
                    variant="secondary"
                    onBack={() => {
                        if (
                            !restoreLock.current &&
                            !confirmationLock.current
                        ) {
                            setPreparedBackup(null);
                        }
                    }}
                />

                <BackupPreviewCard
                    preview={preparedBackup.preview}
                />

                <Card style={styles.privacyCard}>
                    <View
                        style={[
                            styles.privacyHeader,
                            { direction },
                        ]}
                    >
                        <AppIcon
                            name="warning"
                            size={24}
                            color={colors.danger}
                        />

                        <AppText
                            color={colors.danger}
                            style={styles.privacyTitle}
                        >
                            Existing data will be replaced
                        </AppText>
                    </View>

                    <AppText
                        color={colors.textSecondary}
                        style={styles.description}
                    >
                        Restoring this backup will permanently
                        replace your current bicycle,
                        maintenance history, expenses and
                        application settings.
                    </AppText>
                </Card>
            </Screen>
        );
    }

    return (
        <Screen key="backup-settings">
            <ScreenHeader
                title="Backup and restore"
                variant="secondary"
                onBack={() => {
                    if (!exportLock.current && !importLock.current) {
                        router.back();
                    }
                }}
            />

            <AppText
                color={colors.textSecondary}
                style={styles.description}
            >
                Keep a copy of your application data
                or transfer it to another device.
            </AppText>

            {/* Export backup */}

            <Card style={styles.actionCard}>
                <View
                    style={[
                        styles.cardHeader,
                        { direction },
                    ]}
                >
                    <View style={styles.iconContainer}>
                        <AppIcon
                            name="download"
                            size={30}
                            color={colors.primary}
                        />
                    </View>

                    <View style={styles.headerDetails}>
                        <AppText style={styles.title}>
                            Export backup
                        </AppText>

                        <AppText
                            color={colors.textSecondary}
                            style={styles.subtitle}
                        >
                            Save a copy of your data
                        </AppText>
                    </View>
                </View>

                <AppText
                    color={colors.textSecondary}
                    style={styles.description}
                >
                    Export your bicycle, maintenance
                    history, expenses and application
                    settings to a JSON file.
                </AppText>

                {!exportSupported && (
                    <AppText
                        color={colors.textSecondary}
                        style={styles.subtitle}
                    >
                        Backup export is currently
                        supported on Android only.
                    </AppText>
                )}

                <AppButton
                    title={
                        isExporting
                            ? 'Exporting...'
                            : 'Export backup'
                    }
                    icon="download"
                    loading={isExporting}
                    disabled={isBusy || !exportSupported}
                    onPress={handleExport}
                />
            </Card>

            {/* Restore backup */}

            <Card style={styles.actionCard}>
                <View
                    style={[
                        styles.cardHeader,
                        { direction },
                    ]}
                >
                    <View style={styles.iconContainer}>
                        <AppIcon
                            name="restore"
                            size={30}
                            color={colors.primary}
                        />
                    </View>

                    <View style={styles.headerDetails}>
                        <AppText style={styles.title}>
                            Restore backup
                        </AppText>

                        <AppText
                            color={colors.textSecondary}
                            style={styles.subtitle}
                        >
                            Import a previously saved backup
                        </AppText>
                    </View>
                </View>

                <AppText
                    color={colors.textSecondary}
                    style={styles.description}
                >
                    Select a backup file to review its
                    contents before replacing your
                    current application data.
                </AppText>

                <AppButton
                    title={
                        isPreparingImport
                            ? 'Opening backup...'
                            : 'Select backup file'
                    }
                    icon="upload"
                    variant="secondary"
                    loading={isPreparingImport}
                    disabled={
                        isBusy ||
                        !importSupported
                    }
                    onPress={handleSelectBackup}
                />
            </Card>

            {/* Privacy notice */}

            <Card style={styles.privacyCard}>
                <View
                    style={[
                        styles.privacyHeader,
                        { direction },
                    ]}
                >
                    <AppIcon
                        name="shield"
                        size={24}
                        color={colors.primary}
                    />

                    <AppText style={styles.privacyTitle}>
                        Your data stays with you
                    </AppText>
                </View>

                <AppText
                    color={colors.textSecondary}
                    style={styles.description}
                >
                    Backups are not encrypted and may
                    contain personal and financial
                    information. Store them somewhere
                    safe and share them only with
                    people you trust.
                </AppText>
            </Card>
        </Screen>
    );
}

const styles = StyleSheet.create({
    actionCard: {
        gap: spacing.lg,
    },

    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },

    iconContainer: {
        width: 48,
        height: 48,
        flexShrink: 0,

        borderRadius: radius.md,
        backgroundColor: colors.primaryMuted,

        alignItems: 'center',
        justifyContent: 'center',
    },

    headerDetails: {
        flex: 1,
        minWidth: 0,
        gap: spacing.xsPlus,
    },

    title: {
        ...typography.bodyMedium,
        includeFontPadding: false,
    },

    subtitle: {
        ...typography.captionCompact,
        includeFontPadding: false,
    },

    description: {
        ...typography.bodySmall,
        includeFontPadding: false,
    },

    privacyCard: {
        gap: spacing.sm,
    },

    privacyHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },

    privacyTitle: {
        ...typography.bodyMedium,
        flex: 1,
        includeFontPadding: false,
    },
});