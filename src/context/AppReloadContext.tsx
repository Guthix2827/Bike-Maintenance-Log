import {
    createContext,
    useContext,
} from 'react';

type AppReloadContextValue = {
    reloadApplication: () => void;
};

export const AppReloadContext =
    createContext<AppReloadContextValue | null>(
        null,
    );

export function useAppReload(): AppReloadContextValue {
    const context =
        useContext(AppReloadContext);

    if (!context) {
        throw new Error(
            'useAppReload must be used within AppStartup.',
        );
    }

    return context;
}