import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { colors, spacing, createThemedStyles } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeProvider';

export function LoadingIndicator() {
  useTheme();
  return (
    <View style={styles.container} accessibilityRole="progressbar">
      <ActivityIndicator color={colors.primary} />
    </View>
  );
}

const styles = createThemedStyles(
  StyleSheet.create({
    container: {
      padding: spacing.large,
      alignItems: 'center',
      justifyContent: 'center',
    },
  }),
);
