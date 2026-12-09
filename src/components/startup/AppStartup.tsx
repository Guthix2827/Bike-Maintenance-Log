import {
    useEffect,
    useState,
    type ReactNode,
} from 'react';

import {
    ActivityIndicator,
    StyleSheet,
    View,
} from 'react-native';

import * as SplashScreen from 'expo-splash-screen';

import {
    initializeDatabase,
} from '@/database/initialize';

import {
    getSettings,
} from '@/repositories/settingsRepository';

import {
    StartupErrorScreen,
} from './StartupErrorScreen';

import type {
    AppSettings,
} from '@/types/settings';

import {
    colors,
} from '@/theme';

import {
    getGarage,
} from '@/repositories/garageRepository';

import type {
    GarageData,
} from '@/types/garage';

type StartupData = {
    settings: AppSettings;
    garage: GarageData | null;
    expenses: Expense[];
};

type StartupState =
    | {
    status: 'loading';
}
    | {
    status: 'ready';
    data: StartupData;
}
    | {
    status: 'error';
};

type AppStartupProps = {
    children: (data: StartupData) => ReactNode;
};

import {
    getExpenses,
} from '@/repositories/expenseRepository';

import type {
    Expense,
} from '@/types/expense';

export function AppStartup({
                               children,
                           }: AppStartupProps) {
    const [state, setState] =
        useState<StartupState>({
            status: 'loading',
        });

    const [attempt, setAttempt] =
        useState(0);

    useEffect(() => {
        let active = true;

        async function initialize() {
            try {
                await initializeDatabase();
                const [settings, garage, expenses,] = await Promise.all([
                    getSettings(), getGarage(), getExpenses()
                ]);
                if (active) {
                    setState({
                        status: 'ready',
                        data: {
                            settings,
                            garage,
                            expenses,
                        },
                    });
                }
            } catch (error) {
                console.error(
                    'Application initialization failed:',
                    error,
                );

                if (active) {
                    setState({
                        status: 'error',
                    });
                }
            }
        }

        void initialize();

        return () => {
            active = false;
        };
    }, [attempt]);

    useEffect(() => {
        if (state.status === 'loading') {
            return;
        }

        const frame = requestAnimationFrame(() => {
            void SplashScreen.hideAsync()
                .catch(console.error);
        });

        return () => {
            cancelAnimationFrame(frame);
        };
    }, [state.status]);

    function retry() {
        setState({
            status: 'loading',
        });

        setAttempt(
            (current) => current + 1,
        );
    }

    return (
        <View style={styles.container}>
            {state.status === 'loading' && (
                <View style={styles.loading}>
                    <ActivityIndicator
                        size="large"
                        color={colors.primary}
                    />
                </View>
            )}

            {state.status === 'error' && (
                <StartupErrorScreen
                    onRetry={retry}
                />
            )}

            {state.status === 'ready' &&
                children(state.data)}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,

        backgroundColor:
        colors.background,
    },

    loading: {
        flex: 1,

        alignItems: 'center',
        justifyContent: 'center',
    },
});