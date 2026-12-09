import Constants from 'expo-constants';

const repositoryUrl =
    'https://github.com/Guthix2827/Bike-Maintenance-Log';

export const applicationConfig = {
    name: 'Bike Maintenance Log',

    version:
        Constants.expoConfig?.version ?? 'Unknown',

    description:
        'An offline-first bicycle maintenance and expense tracking application designed for delivery riders and frequent cyclists.',

    repositoryUrl,

    licenseUrl: `${repositoryUrl}/blob/master/LICENSE`,
} as const;