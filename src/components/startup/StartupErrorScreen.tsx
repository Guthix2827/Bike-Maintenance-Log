import {
    StyleSheet,
    View,
} from 'react-native';

import {
    Database,
    RefreshCw,
} from 'lucide-react-native';

import {
    SafeAreaView,
} from 'react-native-safe-area-context';

import {
    AppText,
} from '@/components/ui/AppText';

import {
    AppButton,
} from '@/components/ui/AppButton';

import {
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
    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <View style={styles.iconContainer}>
                    <Database
                        size={36}
                        color={colors.danger}
                    />
                </View>

                <AppText
                    variant="h1"
                    style={styles.centeredText}
                >
                    Unable to start
                </AppText>

                <AppText
                    color={colors.textSecondary}
                    style={styles.centeredText}
                >
                    The application could not initialize
                    its local database.
                </AppText>

                <View style={styles.notice}>
                    <AppText
                        color={colors.textSecondary}
                        style={styles.centeredText}
                    >
                        No automatic database reset
                        has been performed.
                    </AppText>
                </View>

                <AppButton
                    title="Try again"
                    icon={RefreshCw}
                    onPress={onRetry}
                />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,

        backgroundColor:
        colors.background,

        justifyContent: 'center',

        padding: spacing.xl,
    },

    content: {
        gap: spacing.lg,
    },

    iconContainer: {
        width: 76,
        height: 76,

        alignSelf: 'center',

        alignItems: 'center',
        justifyContent: 'center',

        borderRadius: radius.xl,

        backgroundColor:
        colors.dangerMuted,
    },

    centeredText: {
        textAlign: 'center',
    },

    notice: {
        padding: spacing.lg,

        borderRadius: radius.lg,

        backgroundColor:
        colors.surface,
    },
});