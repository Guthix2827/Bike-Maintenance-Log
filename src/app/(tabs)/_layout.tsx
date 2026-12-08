import { Tabs } from 'expo-router';
import {
    LayoutDashboard,
    Bike,
    Wallet,
    ChartNoAxesColumn,
    Settings,
} from 'lucide-react-native';

import { colors } from '@/theme';

export default function TabsLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,

                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textSecondary,

                tabBarStyle: {
                    backgroundColor: colors.surface,
                    borderTopColor: colors.border,
                    borderTopWidth: 1,
                    paddingTop: 8,
                },

                tabBarLabelStyle: {
                    fontSize: 11,
                    fontWeight: '500',
                },

                sceneStyle: {
                    backgroundColor: colors.background,
                },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Home',
                    tabBarIcon: ({ color, size }) => (
                        <LayoutDashboard color={color} size={size} />
                    ),
                }}
            />

            <Tabs.Screen
                name="garage"
                options={{
                    title: 'Garage',
                    tabBarIcon: ({ color, size }) => (
                        <Bike color={color} size={size} />
                    ),
                }}
            />

            <Tabs.Screen
                name="expenses"
                options={{
                    title: 'Expenses',
                    tabBarIcon: ({ color, size }) => (
                        <Wallet color={color} size={size} />
                    ),
                }}
            />

            <Tabs.Screen
                name="reports"
                options={{
                    title: 'Reports',
                    tabBarIcon: ({ color, size }) => (
                        <ChartNoAxesColumn color={color} size={size} />
                    ),
                }}
            />

            <Tabs.Screen
                name="settings"
                options={{
                    title: 'Settings',
                    tabBarIcon: ({ color, size }) => (
                        <Settings color={color} size={size} />
                    ),
                }}
            />
        </Tabs>
    );
}