import { Tabs } from 'expo-router';

import { AppTabBar } from '@/navigation/AppTabBar';

import { colors } from '@/theme';

export default function TabsLayout() {
    return (
        <Tabs
            tabBar={(props) => (
                <AppTabBar {...props} />
            )}

            screenOptions={{
                headerShown: false,

                sceneStyle: {
                    backgroundColor:
                    colors.background,
                },
            }}
        >
            <Tabs.Screen
                name="home"
                options={{
                    title: 'Home',
                }}
            />

            <Tabs.Screen
                name="garage"
                options={{
                    title: 'Garage',
                }}
            />

            <Tabs.Screen
                name="expenses"
                options={{
                    title: 'Expenses',
                }}
            />

            <Tabs.Screen
                name="reports"
                options={{
                    title: 'Reports',
                }}
            />

            <Tabs.Screen
                name="settings"
                options={{
                    title: 'Settings',
                }}
            />
        </Tabs>
    );
}