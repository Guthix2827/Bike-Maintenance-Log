import {
    Modal,
    View,
    ScrollView,
    StyleSheet,
} from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { AppButton } from '@/components/ui/AppButton';
import { Divider } from '@/components/ui/Divider';

import {
    typography,
    colors,
    shadows,
    spacing,
    radius,
} from '@/theme';

import { useLocalization } from '@/localization';

type DistanceConfirmationProps = {
    visible: boolean;
    currentKm: number;
    distance: number;
    isSaving: boolean;
    onCancel: () => void;
    onConfirm: () => void;
};

export function DistanceConfirmation({
                                         visible,
                                         currentKm,
                                         distance,
                                         isSaving,
                                         onCancel,
                                         onConfirm,
                                     }: DistanceConfirmationProps) {
    const { locale, direction } =
        useLocalization();

    const numberLocale =
        locale === 'he' ? 'he-IL' : 'en-US';

    const format = (value: number) =>
        value.toLocaleString(numberLocale, {
            maximumFractionDigits: 3,
        });

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            onRequestClose={() => {
                if (!isSaving) {
                    onCancel();
                }
            }}
        >
            <View style={styles.overlay}>
                <ScrollView
                    style={styles.scroll}
                    contentContainerStyle={
                        styles.scrollContent
                    }
                    bounces={false}
                >
                    <View
                        accessibilityViewIsModal
                        onAccessibilityEscape={() => {
                            if (!isSaving) {
                                onCancel();
                            }
                        }}
                        style={[
                            styles.dialog,
                            { direction },
                        ]}
                    >
                        <AppText
                            variant="h3"
                            accessibilityRole="header"
                        >
                            Confirm distance
                        </AppText>

                        <AppText
                            color={colors.textSecondary}
                            style={styles.description}
                        >
                            {`Are you sure you want to add ${
                                format(distance)
                            } km to your bicycle's total distance?`}
                        </AppText>

                        <View style={styles.summary}>
                            <Divider />

                            <View
                                accessible
                                accessibilityLabel={
                                    `Current total: ${format(currentKm)} kilometers`
                                }
                                style={styles.row}
                            >
                                <AppText
                                    color={colors.textSecondary}
                                    style={styles.label}
                                >
                                    Current total
                                </AppText>

                                <AppText style={styles.value}>
                                    {format(currentKm)} km
                                </AppText>
                            </View>

                            <View
                                accessible
                                accessibilityLabel={
                                    `Distance to add: ${format(distance)} kilometers`
                                }
                                style={styles.row}
                            >
                                <AppText
                                    color={colors.textSecondary}
                                    style={styles.label}
                                >
                                    Distance to add
                                </AppText>

                                <AppText
                                    color={colors.primary}
                                    style={styles.addedValue}
                                >
                                    +{format(distance)} km
                                </AppText>
                            </View>

                            <Divider />

                            <View
                                accessible
                                accessibilityLabel={
                                    `New total: ${format(currentKm + distance)} kilometers`
                                }
                                style={styles.row}
                            >
                                <AppText style={styles.label}>
                                    New total
                                </AppText>

                                <AppText
                                    color={colors.primary}
                                    style={styles.total}
                                >
                                    {format(
                                        currentKm + distance,
                                    )}

                                    <AppText
                                        color={colors.textSecondary}
                                        style={styles.unit}
                                    >
                                        {' km'}
                                    </AppText>
                                </AppText>
                            </View>

                            <Divider />
                        </View>

                        <View style={styles.actions}>
                            <View style={styles.action}>
                                <AppButton
                                    title="Cancel"
                                    variant="secondary"
                                    disabled={isSaving}
                                    onPress={onCancel}
                                />
                            </View>

                            <View style={styles.action}>
                                <AppButton
                                    title={
                                        isSaving
                                            ? 'Saving...'
                                            : 'Confirm'
                                    }
                                    loading={isSaving}
                                    disabled={isSaving}
                                    onPress={onConfirm}
                                />
                            </View>
                        </View>
                    </View>
                </ScrollView>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: colors.confirmationBackdrop,
        justifyContent: 'center',
        paddingHorizontal: 22,
        paddingVertical: spacing.xl,
    },

    scroll: {
        flexGrow: 0,
    },

    scrollContent: {
        alignItems: 'center',
    },

    dialog: {
        width: '100%',
        maxWidth: 420,
        backgroundColor: colors.surface,
        borderRadius: radius.dialog,
        padding: 20,
        gap: spacing.md,

        ...shadows.dialog,
    },

    description: {
        fontSize: typography.bodySmall.fontSize,
        lineHeight: typography.bodySmall.lineHeight,
        includeFontPadding: false,
    },

    summary: {
        gap: spacing.md,
        paddingVertical: spacing.xs,
    },

    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.md,
    },

    label: {
        flex: 1,
        fontSize: 13,
        lineHeight: 19,
    },

    value: {
        fontSize: 13,
        lineHeight: 19,
        fontWeight: '500',
        flexShrink: 1,
    },

    addedValue: {
        fontSize: 13,
        lineHeight: 19,
        fontWeight: '600',
        flexShrink: 1,
    },

    total: {
        fontSize: 20,
        lineHeight: 28,
        fontWeight: '700',
        flexShrink: 1,
    },

    unit: {
        fontSize: 12,
        fontWeight: '400',
    },

    actions: {
        flexDirection: 'row',
        gap: spacing.smPlus,
    },

    action: {
        flex: 1,
        minWidth: 0,
    },
});