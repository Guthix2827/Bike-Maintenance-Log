import { Text, type TextProps } from 'react-native';

import { colors, typography } from '@/theme';

type AppTextProps = TextProps & {
  variant?: keyof typeof typography;
  color?: string;
};

export function AppText({
  variant = 'body',
  color = colors.text,
  style,
  children,
  ...props
}: AppTextProps) {
  return (
    <Text
      {...props}
      style={[
        typography[variant],
        { color },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
