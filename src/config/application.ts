import Constants from 'expo-constants';

const repositoryUrl = process.env.EXPO_PUBLIC_REPOSITORY_URL?.trim() ?? '';

export const applicationConfig = {
    name: 'Bike Maintenance Log',

    version:
        Constants.expoConfig?.version ?? 'Unknown',

    description:
        'An offline-first bicycle maintenance and expense tracking application designed for delivery riders and frequent cyclists.',

    repositoryUrl,

    licenseUrl: `${repositoryUrl}/blob/master/LICENSE`,
} as const;