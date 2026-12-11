import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type ReactNode,
} from 'react';

import {
    StyleSheet,
    View,
} from 'react-native';

import {
    AppReloadContext,
} from '@/context/AppReloadContext';

import * as SplashScreen from 'expo-splash-screen';

import { useLocalization } from '@/localization';

import {
    initializeDatabase,
} from '@/database/initialize';

import {
    getSettings,
} from '@/repositories/settingsRepository';

import {
    StartupErrorScreen,
} from './StartupErrorScreen';

import {
    StartupLoadingScreen,
} from './StartupLoadingScreen';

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

import {
    getExpenses,
} from '@/repositories/expenseRepository';

import type {
    Expense,
} from '@/types/expense';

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

export function AppStartup({
                               children,
                           }: AppStartupProps) {
    const { direction } = useLocalization();
    const [state, setState] =
        useState<StartupState>({
            status: 'loading',
        });

    const [attempt, setAttempt] =
        useState(0);

    const databaseInitialized = useRef(false);

    useEffect(() => {
        let active = true;

        async function initialize() {
            try {
                if (!databaseInitialized.current) {
                    await initializeDatabase();
                    databaseInitialized.current = true;
                }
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

    const reloadApplication = useCallback(() => {
        setState({
            status: 'loading',
        });

        setAttempt(
            (current) => current + 1,
        );
    }, []);

    return (
        <View style={[styles.container, { direction }]}>
            {state.status === 'loading' && (
                <StartupLoadingScreen />
            )}

            {state.status === 'error' && (
                <StartupErrorScreen
                    onRetry={reloadApplication}
                />
            )}

            {state.status === 'ready' && (
                <AppReloadContext.Provider
                    key={attempt}
                    value={{
                        reloadApplication,
                    }}
                >
                    {children(state.data)}
                </AppReloadContext.Provider>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,

        backgroundColor:
        colors.background,
    },
});