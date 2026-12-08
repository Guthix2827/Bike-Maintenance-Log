export const developmentConfig = {
    useMockData:
        __DEV__ &&
        process.env.EXPO_PUBLIC_USE_MOCK_DATA === 'true',
} as const;