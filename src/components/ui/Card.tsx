import type { PropsWithChildren } from 'react';

import {
    View,
    StyleSheet,
    type ViewStyle,
    type StyleProp, ViewProps,
} from 'react-native';

import {
  colors,
  radius,
  layout,
  shadows,
} from '@/theme';

type CardProps = PropsWithChildren<
    ViewProps & {
    elevated?: boolean;
}
>;

export function Card({
                         children,
                         style,
                         elevated = false,
                         ...props
                     }: CardProps) {
    return (
        <View
            {...props}
            style={[
                styles.card,
                elevated && styles.elevated,
                style,
            ]}
        >
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: layout.cardPadding,

    ...shadows.card,
  },

  elevated: {
    ...shadows.elevated,
  },
});