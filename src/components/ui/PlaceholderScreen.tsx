import { View, StyleSheet } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';

import { Screen } from './Screen';
import { AppText } from './AppText';
import { colors, spacing } from '@/theme';

type PlaceholderScreenProps = {
  title: string;
  description: string;
  icon: LucideIcon;
};

export function PlaceholderScreen({
  title,
  description,
  icon: Icon,
}: PlaceholderScreenProps) {
  return (
    <Screen>
      <AppText variant="h1">{title}</AppText>

      <View style={styles.content}>
        <Icon
          size={64}
          color={colors.primary}
          strokeWidth={1.5}
        />

        <AppText variant="h2">{title}</AppText>

        <AppText
          color={colors.textSecondary}
          style={styles.description}
        >
          {description}
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    gap: spacing.lg,
  },

  description: {
    textAlign: 'center',
  },
});
