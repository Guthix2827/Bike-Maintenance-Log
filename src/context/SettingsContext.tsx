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
    isValidOnboardingInput,
    type AppSettings,
    type MaintenanceSettings,
    type OnboardingInput,
} from '@/types/settings';

type SettingsAction =
    | {
    type: 'UPDATE_MAINTENANCE_SETTINGS';
    payload: MaintenanceSettings;
}
    | {
    type: 'RESET_MAINTENANCE_SETTINGS';
}
    | {
    type: 'COMPLETE_ONBOARDING';
    payload: OnboardingInput;
};

type SettingsContextValue = {
    settings: AppSettings;

    updateMaintenanceSettings: (
        settings: MaintenanceSettings,
    ) => boolean;

    resetMaintenanceSettings: () => void;

    completeOnboarding: (
        input: OnboardingInput,
    ) => boolean;
};

const SettingsContext =
    createContext<SettingsContextValue | null>(null);

function copyMaintenanceSettings(
    settings: MaintenanceSettings,
): MaintenanceSettings {
    return {
        reminderIntervals: {
            ...settings.reminderIntervals,
        },

        warningPercent:
        settings.warningPercent,
    };
}

function settingsReducer(
    state: AppSettings,
    action: SettingsAction,
): AppSettings {
    switch (action.type) {
        case 'UPDATE_MAINTENANCE_SETTINGS':
            return {
                ...state,

                maintenance:
                    copyMaintenanceSettings(
                        action.payload,
                    ),
            };

        case 'RESET_MAINTENANCE_SETTINGS':
            return {
                ...state,

                maintenance:
                    getDefaultMaintenanceSettings(),
            };

        case 'COMPLETE_ONBOARDING':
            if (state.onboardingCompleted) {
                return state;
            }

            return {
                ...state,

                currency:
                action.payload.currency,

                maintenance:
                    copyMaintenanceSettings(
                        action.payload.maintenance,
                    ),

                onboardingCompleted: true,
            };

        default:
            return state;
    }
}

export function SettingsProvider({
                                     children,
                                 }: {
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

    const completeOnboarding = (
        input: OnboardingInput,
    ): boolean => {
        if (
            settings.onboardingCompleted ||
            !isValidOnboardingInput(input)
        ) {
            return false;
        }

        dispatch({
            type: 'COMPLETE_ONBOARDING',
            payload: input,
        });

        return true;
    };

    return (
        <SettingsContext.Provider
            value={{
                settings,
                updateMaintenanceSettings,
                resetMaintenanceSettings,
                completeOnboarding,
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