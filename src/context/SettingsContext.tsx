import {
    createContext,
    useContext,
    useState,
    useRef,
    type PropsWithChildren,
} from 'react';

import * as settingsRepository
    from '@/repositories/settingsRepository';

import type {
    AppSettings,
    MaintenanceSettings,
    OnboardingInput,
} from '@/types/settings';

type SettingsContextValue = {
    settings: AppSettings;

    isSaving: boolean;

    updateMaintenanceSettings: (
        input: MaintenanceSettings,
    ) => Promise<boolean>;

    resetMaintenanceSettings:
        () => Promise<boolean>;

    completeOnboarding: (
        input: OnboardingInput,
    ) => Promise<boolean>;
};

type SettingsProviderProps = PropsWithChildren<{
    initialSettings: AppSettings;
}>;

const SettingsContext =
    createContext<SettingsContextValue | null>(
        null,
    );

export function SettingsProvider({
                                     children,
                                     initialSettings,
                                 }: SettingsProviderProps) {
    const [settings, setSettings] =
        useState<AppSettings>(
            initialSettings,
        );

    const [isSaving, setIsSaving] =
        useState(false);

    const savingRef = useRef(false);

    async function persistSettings(
        operation: () => Promise<AppSettings>,
    ): Promise<boolean> {
        if (savingRef.current) {
            return false;
        }

        savingRef.current = true;

        setIsSaving(true);

        try {
            const persistedSettings =
                await operation();

            setSettings(persistedSettings);

            return true;
        } catch (error) {
            console.error(
                'Failed to persist application settings:',
                error,
            );

            return false;
        } finally {
            savingRef.current = false;

            setIsSaving(false);
        }
    }

    function updateMaintenanceSettings(
        input: MaintenanceSettings,
    ): Promise<boolean> {
        return persistSettings(
            () =>
                settingsRepository
                    .updateMaintenanceSettings(input),
        );
    }

    function resetMaintenanceSettings(): Promise<boolean> {
        return persistSettings(
            () =>
                settingsRepository
                    .resetMaintenanceSettings(),
        );
    }

    function completeOnboarding(
        input: OnboardingInput,
    ): Promise<boolean> {
        return persistSettings(
            () =>
                settingsRepository
                    .completeOnboarding(input),
        );
    }

    return (
        <SettingsContext.Provider
            value={{
                settings,
                isSaving,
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