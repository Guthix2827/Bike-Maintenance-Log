import type { ReactNode } from 'react';

import {
  View,
  ScrollView,
  StyleSheet,
} from 'react-native';

import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import {
  colors,
  spacing,
  layout,
} from '@/theme';

type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  footer?: ReactNode;
};

export function Screen({
                         children,
                         scroll = true,
                         footer,
                       }: ScreenProps) {
  const insets = useSafeAreaInsets();

  return (
      <SafeAreaView
          style={styles.container}
          edges={['top', 'left', 'right']}
      >
        {scroll ? (
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
              {children}
            </ScrollView>
        ) : (
            <View style={styles.staticContent}>
              {children}
            </View>
        )}

        {footer != null && (
            <View
                style={[
                  styles.footer,
                  {
                    paddingBottom: Math.max(
                        insets.bottom,
                        spacing.md,
                    ),
                  },
                ]}
            >
              {footer}
            </View>
        )}
      </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  scrollView: {
    flex: 1,
  },

  content: {
    padding: layout.screenPadding,
    gap: layout.sectionGap,
  },

  staticContent: {
    flex: 1,
    padding: layout.screenPadding,
    gap: layout.sectionGap,
  },

  footer: {
    backgroundColor: colors.background,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.md,
  },
});