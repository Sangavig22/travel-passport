import { Animated, Pressable, ScrollView, StyleSheet } from 'react-native';
import { AppText } from '../../../components/shared/AppText';
import {
  colors,
  radius,
  spacing,
  createThemedStyles,
  baseColors,
} from '../../../theme/tokens';
import { countryRegions, type CountryRegion } from '../types/region';
import { useEffect, useRef } from 'react';
import { useTheme } from '../../../theme/ThemeProvider';

type Props = {
  selectedRegion: CountryRegion;
  onSelectRegion: (region: CountryRegion) => void;
};

export function RegionFilterChips({ selectedRegion, onSelectRegion }: Props) {
  useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.content}
      accessibilityLabel="Filter countries by region"
    >
      {countryRegions.map(region => {
        return (
          <RegionChip
            key={region}
            region={region}
            selected={selectedRegion === region}
            onPress={() => onSelectRegion(region)}
          />
        );
      })}
    </ScrollView>
  );
}

function RegionChip({
  region,
  selected,
  onPress,
}: {
  region: CountryRegion;
  selected: boolean;
  onPress: () => void;
}) {
  const scale = useRef(new Animated.Value(selected ? 1 : 0.97)).current;
  useEffect(() => {
    Animated.spring(scale, {
      toValue: selected ? 1 : 0.97,
      useNativeDriver: true,
      speed: 24,
    }).start();
  }, [scale, selected]);
  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected }}
        accessibilityLabel={`${region} region`}
        onPress={onPress}
        style={({ pressed }) => [
          styles.chip,
          selected && styles.selectedChip,
          pressed && styles.pressed,
        ]}
      >
        <AppText
          color={selected ? colors.surface : colors.textSecondary}
          style={[styles.label, selected && styles.selectedLabel]}
        >
          {region}
        </AppText>
      </Pressable>
    </Animated.View>
  );
}

const styles = createThemedStyles(
  StyleSheet.create({
    scroll: { marginTop: spacing.small },
    content: { gap: spacing.small, paddingRight: spacing.medium },
    chip: {
      minHeight: 48,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: baseColors.border,
      borderRadius: radius.pill,
      backgroundColor: baseColors.surface,
      paddingHorizontal: spacing.medium,
    },
    selectedChip: {
      backgroundColor: baseColors.primary,
      borderColor: baseColors.primary,
    },
    label: { fontSize: 14 },
    selectedLabel: { fontWeight: '700' },
    pressed: { opacity: 0.78 },
  }),
);
