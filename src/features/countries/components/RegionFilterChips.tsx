import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { AppText } from '../../../components/shared/AppText';
import { colors, radius, spacing } from '../../../theme/tokens';
import { countryRegions, type CountryRegion } from '../types/region';

type Props = {
  selectedRegion: CountryRegion;
  onSelectRegion: (region: CountryRegion) => void;
};

export function RegionFilterChips({ selectedRegion, onSelectRegion }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.content}
      accessibilityLabel="Filter countries by region"
    >
      {countryRegions.map(region => {
        const selected = selectedRegion === region;
        return (
          <Pressable
            key={region}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={`${region} region`}
            onPress={() => onSelectRegion(region)}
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
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { marginTop: spacing.small },
  content: { gap: spacing.small, paddingRight: spacing.medium },
  chip: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.medium,
  },
  selectedChip: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  label: { fontSize: 14 },
  selectedLabel: { fontWeight: '700' },
  pressed: { opacity: 0.78 },
});
