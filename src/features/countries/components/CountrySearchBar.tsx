import { Pressable, StyleSheet, View } from 'react-native';
import { AppIcon } from '../../../components/shared/AppIcon';
import { AppInput } from '../../../components/shared/AppInput';
import {
  colors,
  radius,
  spacing,
  createThemedStyles,
  baseColors,
} from '../../../theme/tokens';

type Props = {
  value: string;
  onChangeText: (value: string) => void;
  onClear: () => void;
};

export function CountrySearchBar({ value, onChangeText, onClear }: Props) {
  return (
    <View style={styles.container}>
      <AppIcon name="search" color={colors.textSecondary} size={20} />
      <AppInput
        accessibilityLabel="Search country names"
        placeholder="Search country names"
        returnKeyType="search"
        value={value}
        onChangeText={onChangeText}
        style={styles.input}
      />
      {value.length > 0 && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          onPress={onClear}
          hitSlop={4}
          style={({ pressed }) => [
            styles.clearButton,
            pressed && styles.pressed,
          ]}
        >
          <AppIcon name="x-circle" color={colors.textSecondary} size={19} />
        </Pressable>
      )}
    </View>
  );
}

const styles = createThemedStyles(
  StyleSheet.create({
    container: {
      minHeight: 56,
      marginTop: spacing.medium,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.small,
      paddingLeft: spacing.medium,
      paddingRight: 4,
      backgroundColor: baseColors.surface,
      borderWidth: 1,
      borderColor: baseColors.border,
      borderRadius: radius.medium,
    },
    input: {
      flex: 1,
      minHeight: 52,
      paddingHorizontal: 0,
      borderWidth: 0,
      backgroundColor: 'transparent',
    },
    clearButton: {
      minWidth: 48,
      minHeight: 48,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pressed: { opacity: 0.7 },
  }),
);
