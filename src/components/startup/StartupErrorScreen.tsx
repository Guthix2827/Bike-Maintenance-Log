import {
    StyleSheet,
    View,
    ScrollView,
} from 'react-native';

import {
    SafeAreaView,
} from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppButton } from '@/components/ui/AppButton';
import { Card } from '@/components/ui/Card';

import { useLocalization } from '@/localization';

import {
    typography,
    colors,
    spacing,
    radius,
} from '@/theme';

type StartupErrorScreenProps = {
    onRetry: () => void;
};

export function StartupErrorScreen({
                                       onRetry,
                                   }: StartupErrorScreenProps) {
    const { direction } = useLocalization();

    return (
        <SafeAreaView
            style={[
                styles.container,
                { direction },
            ]}
        >
            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.hero}>
                    <AppIcon
                        name="database"
                        size={54}
                        color={colors.danger}
                    />
                </View>

                <AppText
                    variant="h1"
                    color={colors.textStrong}
                    style={styles.title}
                    accessibilityRole="header"
                >
                    Unable to start
                </AppText>

                <AppText
                    color={colors.textSecondary}
                    style={styles.description}
                >
                    The application could not initialize
                    its local database.
                </AppText>

                <Card style={styles.notice}>
                    <View style={styles.shield}>
                        <AppIcon
                            name="shield"
                            size={30}
                            color={colors.primary}
                        />
                    </View>

                    <View style={styles.noticeDetails}>
                        <AppText style={styles.noticeTitle}>
                            Your local data
                        </AppText>

                        <AppText
                            color={colors.textSecondary}
                            style={styles.noticeText}
                        >
                            No automatic database reset
                            has been performed.
                        </AppText>
                    </View>
                </Card>

                <View style={styles.retry}>
                    <AppButton
                        title="Try again"
                        icon="refresh"
                        segmented
                        onPress={onRetry}
                    />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },

    content: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: spacing.xl,
    },

    hero: {
        width: 88,
        height: 88,

        alignSelf: 'center',
        alignItems: 'center',
        justifyContent: 'center',

        borderRadius: radius.xl,
        backgroundColor: colors.dangerMuted,

        marginBottom: spacing.xl,
    },

    title: {
        fontSize: 25,
        lineHeight: 33,
        fontWeight: '700',
        letterSpacing: -0.7,
        textAlign: 'center',
        includeFontPadding: false,
    },

    description: {
        fontSize: 14,
        lineHeight: 22,
        textAlign: 'center',
        includeFontPadding: false,

        marginTop: spacing.md,
        marginBottom: 26,
    },

    notice: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        padding: spacing.lg,
        gap: spacing.md,
    },

    shield: {
        width: 44,
        height: 44,
        flexShrink: 0,

        borderRadius: radius.md,
        backgroundColor: colors.primaryMuted,

        alignItems: 'center',
        justifyContent: 'center',
    },

    noticeDetails: {
        flex: 1,
        minWidth: 0,
        gap: spacing.xsPlus,
    },

    noticeTitle: {
        ...typography.bodySemibold,
        includeFontPadding: false,
    },

    noticeText: {
        fontSize: 12,
        lineHeight: 19,
        includeFontPadding: false,
    },

    retry: {
        marginTop: 26,
    },
});