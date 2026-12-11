import {
    View,
    Pressable,
    StyleSheet,
} from 'react-native';

import type { ComponentProps } from 'react';
import { Tabs } from 'expo-router';

import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';

import type {
    IconName,
} from '@/components/ui/iconRegistry';

import {
    colors,
    navigationLayout,
} from '@/theme';

import { useLocalization } from '@/localization';

type AppTabBarProps = Parameters<
    NonNullable<ComponentProps<typeof Tabs>['tabBar']>
>[0];

const tabIcons: Record<string, IconName> = {
    home: 'home',
    garage: 'bike',
    expenses: 'wallet',
    reports: 'document',
    settings: 'settings',
};

export function AppTabBar({
                              state,
                              descriptors,
                              emitter,
                              navigateToTab,
                              insets,
                          }: AppTabBarProps) {
    const { direction } = useLocalization();

    return (
        <View
            style={[
                styles.container,
                {
                    direction,

                    paddingBottom: Math.max(
                        insets.bottom,
                        navigationLayout.paddingBottom,
                    ),

                    paddingLeft:
                        insets.left +
                        navigationLayout.paddingHorizontal,

                    paddingRight:
                        insets.right +
                        navigationLayout.paddingHorizontal,
                },
            ]}
        >
            {state.routes.map((route, index) => {
                const { options } =
                    descriptors[route.key];

                const focused =
                    state.index === index;

                const label =
                    typeof options.tabBarLabel === 'string'
                        ? options.tabBarLabel
                        : options.title ?? route.name;

                const foreground = focused
                    ? colors.primary
                    : colors.textSecondary;

                const icon =
                    tabIcons[route.name] ?? 'home';

                function handlePress() {
                    const event = emitter.emit({
                        type: 'tabPress',
                        target: route.key,
                        canPreventDefault: true,
                    });

                    if (!focused && !event.defaultPrevented) {
                        navigateToTab(route.key);
                    }
                }

                function handleLongPress() {
                    emitter.emit({
                        type: 'tabLongPress',
                        target: route.key,
                    });
                }

                return (
                    <Pressable
                        key={route.key}

                        accessibilityRole="tab"

                        accessibilityLabel={
                            options.tabBarAccessibilityLabel
                            ?? label
                        }

                        accessibilityState={{
                            selected: focused,
                        }}

                        onPress={handlePress}
                        onLongPress={handleLongPress}

                        style={({ pressed }) => [
                            styles.item,
                            pressed && styles.pressed,
                        ]}
                    >
                        <View
                            style={[
                                styles.iconContainer,
                                {
                                    backgroundColor: focused
                                        ? colors.primaryTrack
                                        : colors.transparent,
                                },
                            ]}
                        >
                            <AppIcon
                                name={icon}
                                size={navigationLayout.iconSize}
                                color={foreground}
                            />
                        </View>

                        <AppText
                            variant="navigation"
                            color={foreground}
                            style={styles.label}
                        >
                            {label}
                        </AppText>
                    </Pressable>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'stretch',

        backgroundColor: colors.surface,

        borderTopWidth:
        StyleSheet.hairlineWidth,

        borderTopColor: colors.divider,

        paddingTop:
        navigationLayout.paddingTop,
    },

    item: {
        flex: 1,
        minWidth: 0,

        minHeight:
        navigationLayout.itemMinHeight,

        alignItems: 'center',
        justifyContent: 'center',

        gap: navigationLayout.itemGap,
    },

    iconContainer: {
        width: navigationLayout.iconContainerWidth,
        height: navigationLayout.iconContainerHeight,

        borderRadius: navigationLayout.iconContainerRadius,
        overflow: 'hidden',

        alignItems: 'center',
        justifyContent: 'center',
    },

    label: {
        textAlign: 'center',
        maxWidth: '100%',
    },

    pressed: {
        opacity: 0.7,
    },
});