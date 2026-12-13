import type { PropsWithChildren } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
  type ViewProps,
} from 'react-native';
import { spacing, createThemedStyles, baseColors } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeProvider';

type ScreenContainerProps = PropsWithChildren<
  { scroll?: boolean } & ViewProps & ScrollViewProps
>;

export function ScreenContainer({
  children,
  scroll = false,
  style,
  ...props
}: ScreenContainerProps) {
  useTheme();
  if (scroll)
    return (
      <ScrollView contentContainerStyle={[styles.content, style]} {...props}>
        {children}
      </ScrollView>
    );
  return (
    <View style={[styles.content, style]} {...props}>
      {children}
    </View>
  );
}

const styles = createThemedStyles(
  StyleSheet.create({
    content: {
      flexGrow: 1,
      backgroundColor: baseColors.background,
      padding: spacing.large,
    },
  }),
);
