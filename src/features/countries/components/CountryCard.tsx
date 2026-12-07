import { memo, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { AppIcon } from '../../../components/shared/AppIcon';
import { AppText } from '../../../components/shared/AppText';
import { colors, elevation, radius, spacing } from '../../../theme/tokens';
import {
  formatPopulation,
  getCapital,
  getRegion,
} from '../utils/countryFormatting';
import type { Country } from '../types/country';

type Props = { country: Country; onPress: () => void };

function CountryCardComponent({ country, onPress }: Props) {
  const [imageFailed, setImageFailed] = useState(false);
  const flagUrl = country.flags.png;
  const showFlag = !!flagUrl && !imageFailed;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`View ${country.name.common}, ${getCapital(
        country.capital,
      )}, ${getRegion(country.region)}, population ${formatPopulation(
        country.population,
      )}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.flagFrame}>
        {showFlag ? (
          <Image
            source={{ uri: flagUrl }}
            resizeMode="contain"
            accessibilityLabel={
              country.flags.alt || `Flag of ${country.name.common}`
            }
            onError={() => setImageFailed(true)}
            style={styles.flag}
          />
        ) : (
          <View style={styles.flagFallback}>
            <AppIcon name="globe" color={colors.primary} size={26} />
          </View>
        )}
      </View>
      <View style={styles.details}>
        <AppText numberOfLines={1} style={styles.countryName}>
          {country.name.common}
        </AppText>
        <View style={styles.metaRow}>
          <AppIcon name="map-pin" color={colors.secondary} size={14} />
          <AppText
            numberOfLines={1}
            color={colors.textSecondary}
            style={styles.metaText}
          >
            {getCapital(country.capital)}
          </AppText>
        </View>
        <View style={styles.tagRow}>
          <AppText numberOfLines={1} style={styles.regionTag}>
            {getRegion(country.region)}
          </AppText>
          <AppText
            numberOfLines={1}
            color={colors.textSecondary}
            style={styles.population}
          >
            {formatPopulation(country.population)}
          </AppText>
        </View>
      </View>
      <AppIcon name="chevron-right" color={colors.textSecondary} size={19} />
    </Pressable>
  );
}

export const CountryCard = memo(CountryCardComponent);

const styles = StyleSheet.create({
  card: {
    minHeight: 112,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.medium,
    padding: spacing.small,
    gap: spacing.medium,
    borderWidth: 1,
    borderColor: colors.border,
    ...elevation.card,
  },
  pressed: { opacity: 0.86, transform: [{ scale: 0.99 }] },
  flagFrame: {
    width: 104,
    height: 88,
    borderRadius: radius.small,
    overflow: 'hidden',
    backgroundColor: colors.skeleton,
  },
  flag: { width: '100%', height: '100%' },
  flagFallback: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  details: { flex: 1, minWidth: 0, gap: 5 },
  countryName: { fontSize: 17, fontWeight: '700' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { flexShrink: 1, fontSize: 13 },
  tagRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 },
  regionTag: {
    flexShrink: 1,
    overflow: 'hidden',
    color: colors.primary,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
    fontSize: 11,
    fontWeight: '600',
  },
  population: { flexShrink: 1, fontSize: 11 },
});
