import Constants from 'expo-constants';

const repositoryUrl = process.env.EXPO_PUBLIC_REPOSITORY_URL?.trim() ?? '';

export const applicationConfig = {
    name: 'Bike Maintenance Log',
    version: Constants.expoConfig?.version ?? 'Unknown',
    repositoryUrl,
    licenseUrl: `${repositoryUrl}/blob/master/LICENSE`,
} as const;
