import type { PropsWithChildren } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
  type ViewProps,
} from 'react-native';
import { colors, spacing } from '../../theme/tokens';

type ScreenContainerProps = PropsWithChildren<
  { scroll?: boolean } & ViewProps & ScrollViewProps
>;

export function ScreenContainer({
  children,
  scroll = false,
  style,
  ...props
}: ScreenContainerProps) {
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

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    backgroundColor: colors.background,
    padding: spacing.large,
  },
});
