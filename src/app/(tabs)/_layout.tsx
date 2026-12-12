import { Tabs } from 'expo-router';
import { AppTabBar } from '@/navigation/AppTabBar';
import { colors } from '@/theme';
import { useLocalization } from '@/localization';

export default function TabsLayout() {
    const { t } = useLocalization();
    return (
        <Tabs
            tabBar={props => <AppTabBar {...props} />}

            screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}
        >
            <Tabs.Screen name="home" options={{ title: t('navigation.home') }} />
            <Tabs.Screen name="garage" options={{ title: t('navigation.garage') }} />
            <Tabs.Screen name="expenses" options={{ title: t('navigation.expenses') }} />
            <Tabs.Screen name="reports" options={{ title: t('navigation.reports') }} />
            <Tabs.Screen name="settings" options={{ title: t('navigation.settings') }} />
        </Tabs>
    );
}
