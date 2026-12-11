import { colors } from '@/theme';
import { View } from 'react-native';

import {
    iconSizes,
    type IconSize,
} from '@/theme/icons';

import {
    useLocalization,
} from '@/localization';

import {
    iconRegistry,
    directionalIcons,
    type IconName,
} from './iconRegistry';

type AppIconProps = {
    name: IconName;
    size?: IconSize | number;
    color?: string;
};

export function AppIcon({
                            name,
                            size = 'lg',
                            color = colors.text,
                        }: AppIconProps) {
    const { isRTL } = useLocalization();

    const Icon = iconRegistry[name];

    const resolvedSize =
        typeof size === 'number'
            ? size
            : iconSizes[size];

    return (
        <View
            accessible={false}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            pointerEvents="none"
        >
            <Icon
                size={resolvedSize}
                color={color}
                weight="regular"
                mirrored={
                    isRTL &&
                    directionalIcons.has(name)
                }
            />
        </View>
    );
}