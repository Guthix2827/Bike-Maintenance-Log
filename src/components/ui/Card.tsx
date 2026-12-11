import type { PropsWithChildren } from 'react';

import {
  View,
  StyleSheet,
  type ViewStyle,
  type StyleProp,
} from 'react-native';

import {
  colors,
  radius,
  layout,
  shadows,
} from '@/theme';

type CardProps = PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
  elevated?: boolean;
}>;

export function Card({
                       children,
                       style,
                       elevated = false,
                     }: CardProps) {
  return (
      <View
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