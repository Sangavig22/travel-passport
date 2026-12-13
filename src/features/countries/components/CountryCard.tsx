import { memo, useEffect, useRef, useState } from 'react';
import { Animated, Image, Pressable, StyleSheet, View } from 'react-native';
import { AppIcon } from '../../../components/shared/AppIcon';
import { AppText } from '../../../components/shared/AppText';
import {
  colors,
  elevation,
  radius,
  spacing,
  createThemedStyles,
  baseColors,
} from '../../../theme/tokens';
import {
  formatPopulation,
  getCapital,
  getRegion,
} from '../utils/countryFormatting';
import type { Country } from '../types/country';
import { useTheme } from '../../../theme/ThemeProvider';

type Props = {
  country: Country;
  onPress: () => void;
  isFavourite?: boolean;
  onToggleFavourite?: () => void;
};

function CountryCardComponent({
  country,
  onPress,
  isFavourite = false,
  onToggleFavourite,
}: Props) {
  useTheme();
  const [imageFailed, setImageFailed] = useState(false);
  const fade = useRef(new Animated.Value(0)).current;
  const heartScale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.timing(fade, {
      toValue: 1,
      duration: 240,
      useNativeDriver: true,
    }).start();
  }, [fade]);
  useEffect(() => {
    Animated.sequence([
      Animated.spring(heartScale, {
        toValue: 1.22,
        useNativeDriver: true,
        speed: 30,
      }),
      Animated.spring(heartScale, {
        toValue: 1,
        useNativeDriver: true,
        speed: 24,
      }),
    ]).start();
  }, [heartScale, isFavourite]);
  const flagUrl = country.flags.png;
  const showFlag = !!flagUrl && !imageFailed;

  return (
    <Animated.View style={[styles.card, { opacity: fade }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View ${country.name.common}, ${getCapital(
          country.capital,
        )}, ${getRegion(country.region)}, population ${formatPopulation(
          country.population,
        )}`}
        onPress={onPress}
        style={({ pressed }) => [styles.cardContent, pressed && styles.pressed]}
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
        {!onToggleFavourite && (
          <AppIcon
            name="chevron-right"
            color={colors.textSecondary}
            size={19}
          />
        )}
      </Pressable>
      {onToggleFavourite && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${isFavourite ? 'Remove' : 'Add'} ${
            country.name.common
          } ${isFavourite ? 'from' : 'to'} favourites`}
          accessibilityState={{ selected: isFavourite }}
          onPress={onToggleFavourite}
          style={({ pressed }) => [
            styles.favouriteButton,
            isFavourite && styles.favouriteSelected,
            pressed && styles.pressed,
          ]}
        >
          <Animated.View style={{ transform: [{ scale: heartScale }] }}>
            <AppIcon
              name="heart"
              color={isFavourite ? colors.accent : colors.textSecondary}
              size={20}
            />
          </Animated.View>
        </Pressable>
      )}
    </Animated.View>
  );
}

export const CountryCard = memo(CountryCardComponent);

const styles = createThemedStyles(
  StyleSheet.create({
    card: {
      minHeight: 112,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: baseColors.surface,
      borderRadius: radius.medium,
      padding: spacing.small,
      borderWidth: 1,
      borderColor: baseColors.border,
      ...elevation.card,
    },
    cardContent: {
      flex: 1,
      minWidth: 0,
      minHeight: 110,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.medium,
      padding: spacing.small,
      borderRadius: radius.medium,
    },
    favouriteButton: {
      minWidth: 48,
      minHeight: 48,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radius.pill,
      marginRight: spacing.small,
    },
    favouriteSelected: { backgroundColor: baseColors.primarySoft },
    pressed: { opacity: 0.86, transform: [{ scale: 0.99 }] },
    flagFrame: {
      width: 104,
      height: 88,
      borderRadius: radius.small,
      overflow: 'hidden',
      backgroundColor: baseColors.skeleton,
    },
    flag: { width: '100%', height: '100%' },
    flagFallback: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    details: { flex: 1, minWidth: 0, gap: 5 },
    countryName: { fontSize: 17, fontWeight: '700' },
    metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    metaText: { flexShrink: 1, fontSize: 13 },
    tagRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 2,
    },
    regionTag: {
      flexShrink: 1,
      overflow: 'hidden',
      color: baseColors.primary,
      backgroundColor: baseColors.primarySoft,
      borderRadius: radius.pill,
      paddingHorizontal: 8,
      paddingVertical: 3,
      fontSize: 11,
      fontWeight: '600',
    },
    population: { flexShrink: 1, fontSize: 11 },
  }),
);
