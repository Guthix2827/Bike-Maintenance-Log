import {
    Text,
    StyleSheet,
    type TextProps,
    type TextStyle,
} from 'react-native';

import { useLocalization } from '@/localization';
import { isLoaded } from 'expo-font';

import {
    colors,
    typography,
} from '@/theme';

import {
    getFontFamily,
    resolveFontWeight,
} from '@/theme/fonts';

type AppTextProps = TextProps & {
    variant?: keyof typeof typography;
    color?: string;
    currency?: boolean;
};

export function AppText({
                            variant = 'body',
                            color = colors.text,
                            currency = false,
                            style,
                            children,
                            ...props
                        }: AppTextProps) {
    const { locale, direction } = useLocalization();
    const defaultStyle: TextStyle = {
        ...typography[variant],
        color,
        textAlign: direction === 'rtl'
            ? 'right'
            : 'left',
        writingDirection: direction,
    };

    const resolvedStyle = {
        ...defaultStyle,
        ...StyleSheet.flatten(style),
    };
    const weight = resolveFontWeight(
        resolvedStyle.fontWeight,
    );

    const fontFamily = getFontFamily(
        locale,
        weight,
        currency,
    );

    return (
        <Text
            {...props}
            style={[
                resolvedStyle,
                !resolvedStyle.fontFamily &&
                isLoaded(fontFamily)
                    ? {
                        fontFamily,
                        fontWeight: 'normal',
                    }
                    : undefined,
            ]}
        >
            {children}
        </Text>
    );
}