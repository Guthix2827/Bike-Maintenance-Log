import {
    createContext,
    useContext,
    useReducer,
    type ReactNode,
} from 'react';

import {
    getDefaultSettings,
    getDefaultMaintenanceSettings,
    isValidMaintenanceSettings,
    type AppSettings,
    type MaintenanceSettings,
} from '@/types/settings';

type SettingsAction =
    | {
    type: 'UPDATE_MAINTENANCE_SETTINGS';
    payload: MaintenanceSettings;
}
    | {
    type: 'RESET_MAINTENANCE_SETTINGS';
};

type SettingsContextValue = {
    settings: AppSettings;

    updateMaintenanceSettings: (
        settings: MaintenanceSettings,
    ) => boolean;

    resetMaintenanceSettings: () => void;
};

const SettingsContext =
    createContext<SettingsContextValue | null>(null);

function settingsReducer(
    state: AppSettings,
    action: SettingsAction,
): AppSettings {
    switch (action.type) {
        case 'UPDATE_MAINTENANCE_SETTINGS':
            return {
                ...state,

                maintenance: {
                    reminderIntervals: {
                        ...action.payload.reminderIntervals,
                    },

                    warningPercent:
                    action.payload.warningPercent,
                },
            };

        case 'RESET_MAINTENANCE_SETTINGS':
            return {
                ...state,

                maintenance:
                    getDefaultMaintenanceSettings(),
            };

        default:
            return state;
    }
}

export function SettingsProvider({children}: {
    children: ReactNode;
}) {
    const [settings, dispatch] = useReducer(
        settingsReducer,
        undefined,
        getDefaultSettings,
    );

    const updateMaintenanceSettings = (
        input: MaintenanceSettings,
    ): boolean => {
        if (!isValidMaintenanceSettings(input)) {
            return false;
        }

        dispatch({
            type: 'UPDATE_MAINTENANCE_SETTINGS',
            payload: input,
        });

        return true;
    };

    const resetMaintenanceSettings = () => {
        dispatch({
            type: 'RESET_MAINTENANCE_SETTINGS',
        });
    };

    return (
        <SettingsContext.Provider
            value={{
                settings,
                updateMaintenanceSettings,
                resetMaintenanceSettings,
            }}
        >
            {children}
        </SettingsContext.Provider>
    );
}

export function useSettings(): SettingsContextValue {
    const context = useContext(SettingsContext);

    if (!context) {
        throw new Error(
            'useSettings must be used within SettingsProvider',
        );
    }

    return context;
}