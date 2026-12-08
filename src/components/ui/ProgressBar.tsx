import { View, StyleSheet } from 'react-native';

import { colors, radius } from '../../theme';

type ProgressBarProps = {
  progress: number;
  color?: string;
  height?: number;
};

export function ProgressBar({
  progress,
  color = colors.primary,
  height = 6,
}: ProgressBarProps) {
  const percentage = Math.min(
    100,
    Math.max(0, progress),
  );

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{
        min: 0,
        max: 100,
        now: percentage,
      }}
      style={[styles.track, { height }]}
    >
      <View
        style={[
          styles.fill,
          {
            width: `${percentage}%`,
            backgroundColor: color,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    backgroundColor: colors.border,
    borderRadius: radius.full,
    overflow: 'hidden',
  },

  fill: {
    height: '100%',
    borderRadius: radius.full,
  },
});
