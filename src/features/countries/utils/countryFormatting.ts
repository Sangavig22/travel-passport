const populationUnits = [
  { value: 1_000_000_000_000, label: 'trillion' },
  { value: 1_000_000_000, label: 'billion' },
  { value: 1_000_000, label: 'million' },
] as const;

export function formatPopulation(population?: number): string {
  if (
    population === undefined ||
    !Number.isFinite(population) ||
    population < 0
  ) {
    return 'Population unavailable';
  }
  const unit = populationUnits.find(({ value }) => population >= value);
  if (!unit) return Math.round(population).toLocaleString('en-US');
  const amount = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 1,
  }).format(population / unit.value);
  return `${amount} ${unit.label}`;
}

export function getCapital(capitals?: string[]): string {
  return capitals?.find(capital => capital.trim()) ?? 'Capital not listed';
}

export function getRegion(region?: string): string {
  return region?.trim() || 'Region unavailable';
}
