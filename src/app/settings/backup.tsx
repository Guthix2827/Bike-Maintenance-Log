import { useLocalization as useUiLocalization, useLocalization } from '@/localization';
import { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Alert, Platform, BackHandler } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppButton } from '@/components/ui/AppButton';
import { exportBackup } from '@/backup/services/backupExportService';
import { colors, typography, spacing, radius } from '@/theme';
import { BackupPreviewCard } from '@/components/backup/BackupPreviewCard';
import { prepareBackupImport, restorePreparedBackup, BackupImportError } from '@/backup/services/backupImportService';
import { BackupValidationError } from '@/backup/validation/backupValidationError';
import type { PreparedBackup } from '@/backup/types/backup';
import { useAppReload } from '@/context/AppReloadContext';
import { useSettings } from '@/context/SettingsContext';
import { useGarage } from '@/context/GarageContext';
import { useExpenses } from '@/context/ExpenseContext';

export default function BackupSettingsScreen() {
    const { t: localize } = useUiLocalization();
    const router = useRouter();
    const { direction } = useLocalization();
    const [isExporting, setIsExporting] = useState(false);
    const exportLock = useRef(false);
    const exportSupported = Platform.OS === 'android' || Platform.OS === 'ios';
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
    const isApplicationSaving = isSavingSettings || isSavingGarage || isSavingExpenses;
    useEffect(() => {
        const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
            if (exportLock.current || importLock.current || restoreLock.current || confirmationLock.current) {
                return true;
            }

            if (preparedBackup) {
                setPreparedBackup(null);
                return true;
            }

            return false;
        });

        return () => subscription.remove();
    }, [preparedBackup]);

    const handleExport = async () => {
        if (exportLock.current || importLock.current || !exportSupported) {
            return;
        }

        exportLock.current = true;
        setIsExporting(true);

        try {
            const result = await exportBackup();

            if (result === 'saved') {
                Alert.alert(
                    localize('remaining.backup_saved'),
                    localize('remaining.your_application_data_has_been_exported_successfully'),
                );
            }
        } catch (error) {
            console.warn('Backup export failed:', error);
            Alert.alert(
                localize('remaining.unable_to_export_backup'),
                localize('remaining.your_backup_could_not_be_saved_please_try_again'),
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
                Alert.alert(localize('remaining.invalid_backup'), error.message);
                return;
            }

            if (error instanceof BackupImportError) {
                Alert.alert(localize('remaining.unable_to_import_backup'), error.message);
                return;
            }

            Alert.alert(
                localize('remaining.unable_to_import_backup'),
                localize('remaining.the_selected_backup_could_not_be_opened_please_try_again'),
            );
        } finally {
            importLock.current = false;
            setIsPreparingImport(false);
        }
    };
    const handleRestore = (backup: PreparedBackup) => {
        if (restoreLock.current || exportLock.current || importLock.current || isApplicationSaving) {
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
                localize('review.unable_to_restore_backup'),
                localize('review.your_backup_could_not_be_restored_your_existing_data_has_not_been_replaced'),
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
        if (!preparedBackup || restoreLock.current || confirmationLock.current || isBusy || isApplicationSaving) {
            return;
        }

        const backup = preparedBackup;
        confirmationLock.current = true;
        Alert.alert(
            localize('review.restore_question'),
            localize(
                'review.this_will_permanently_replace_your_current_bicycle_maintenance_history_expenses_and_application',
            ),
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
                        testID="backup-restore"
                        title={isRestoring ? localize('review.restoring') : localize('review.restore_backup')}
                        icon="restore"
                        variant="destructive"
                        loading={isRestoring}
                        disabled={isBusy || isApplicationSaving}
                        onPress={confirmRestore}
                    />
                }
            >
                <ScreenHeader
                    title={localize('ui.restore_backup')}
                    variant="secondary"
                    onBack={() => {
                        if (!restoreLock.current && !confirmationLock.current) {
                            setPreparedBackup(null);
                        }
                    }}
                />
                <BackupPreviewCard preview={preparedBackup.preview} />
                <Card style={styles.privacyCard}>
                    <View style={[styles.privacyHeader, { direction }]}>
                        <AppIcon name="warning" size={24} color={colors.danger} />
                        <AppText color={colors.danger} style={styles.privacyTitle}>
                            {localize('remaining.existing_data_will_be_replaced')}
                        </AppText>
                    </View>
                    <AppText color={colors.textSecondary} style={styles.description}>
                        {localize(
                            'review.restoring_this_backup_will_permanently_replace_your_current_bicycle_maintenance_history_expense',
                        )}
                    </AppText>
                </Card>
            </Screen>
        );
    }

    return (
        <Screen testID="backup-screen" key="backup-settings">
            <ScreenHeader
                title={localize('ui.backup_and_restore')}
                variant="secondary"
                onBack={() => {
                    if (!exportLock.current && !importLock.current) {
                        router.back();
                    }
                }}
            />
            <AppText color={colors.textSecondary} style={styles.description}>
                {localize('remaining.keep_a_copy_of_your_application_data_or_transfer_it_to_another_device')}
            </AppText>
            {/* Export backup */}
            <Card style={styles.actionCard}>
                <View style={[styles.cardHeader, { direction }]}>
                    <View style={styles.iconContainer}>
                        <AppIcon name="download" size={30} color={colors.primary} />
                    </View>
                    <View style={styles.headerDetails}>
                        <AppText style={styles.title}>{localize('ui.export_backup')}</AppText>
                        <AppText color={colors.textSecondary} style={styles.subtitle}>
                            {localize('remaining.save_a_copy_of_your_data')}
                        </AppText>
                    </View>
                </View>
                <AppText color={colors.textSecondary} style={styles.description}>
                    {localize('remaining.export_application_settings')}
                </AppText>
                {!exportSupported && (
                    <AppText color={colors.textSecondary} style={styles.subtitle}>
                        {localize('remaining.backup_export_is_unsupported_on_this_platform')}
                    </AppText>
                )}
                <AppButton
                    testID="backup-export"
                    title={isExporting ? 'Exporting...' : localize('review.export_backup')}
                    icon="download"
                    loading={isExporting}
                    disabled={isBusy || !exportSupported}
                    onPress={handleExport}
                />
            </Card>
            {/* Restore backup */}
            <Card style={styles.actionCard}>
                <View style={[styles.cardHeader, { direction }]}>
                    <View style={styles.iconContainer}>
                        <AppIcon name="restore" size={30} color={colors.primary} />
                    </View>
                    <View style={styles.headerDetails}>
                        <AppText style={styles.title}>{localize('ui.restore_backup')}</AppText>
                        <AppText color={colors.textSecondary} style={styles.subtitle}>
                            {localize('remaining.import_a_previously_saved_backup')}
                        </AppText>
                    </View>
                </View>
                <AppText color={colors.textSecondary} style={styles.description}>
                    {localize(
                        'remaining.select_a_backup_file_to_review_its_contents_before_replacing_your_current_application',
                    )}
                </AppText>
                <AppButton
                    testID="backup-import"
                    title={
                        isPreparingImport ? localize('review.opening_backup') : localize('review.select_backup_file')
                    }
                    icon="upload"
                    variant="secondary"
                    loading={isPreparingImport}
                    disabled={isBusy || !importSupported}
                    onPress={handleSelectBackup}
                />
            </Card>
            {/* Privacy notice */}
            <Card style={styles.privacyCard}>
                <View style={[styles.privacyHeader, { direction }]}>
                    <AppIcon name="shield" size={24} color={colors.primary} />
                    <AppText style={styles.privacyTitle}>{localize('ui.your_data_stays_with_you')}</AppText>
                </View>
                <AppText color={colors.textSecondary} style={styles.description}>
                    {localize(
                        'review.backups_are_not_encrypted_and_may_contain_personal_and_financial_information_store_them_somewhe',
                    )}
                </AppText>
            </Card>
        </Screen>
    );
}

const styles = StyleSheet.create({
    actionCard: { gap: spacing.lg },
    cardHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    iconContainer: {
        width: 48,
        height: 48,
        flexShrink: 0,
        borderRadius: radius.md,
        backgroundColor: colors.primaryMuted,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerDetails: { flex: 1, minWidth: 0, gap: spacing.xsPlus },
    title: { ...typography.bodyMedium, includeFontPadding: false },
    subtitle: { ...typography.captionCompact, includeFontPadding: false },
    description: { ...typography.bodySmall, includeFontPadding: false },
    privacyCard: { gap: spacing.sm },
    privacyHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    privacyTitle: { ...typography.bodyMedium, flex: 1, includeFontPadding: false },
});
