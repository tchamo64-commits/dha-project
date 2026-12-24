import type { CameroonRegion, CurrencyCode, IncomeTier } from '@/types';

export interface RegionMeta {
  id: CameroonRegion;
  capital: string;
  cities: string[];
  /** Short context used in advice copy (FR-014, FR-021). */
  marketNote: string;
  /** Altitude / climate hint that changes exercise feasibility. */
  climate: 'highland' | 'coastal' | 'savannah' | 'forest' | 'sahel';
}

/** The 10 regions of Cameroon, per SRS section 1.2. */
export const CAMEROON_REGIONS: RegionMeta[] = [
  {
    id: 'Adamawa',
    capital: 'Ngaoundéré',
    cities: ['Ngaoundéré', 'Meiganga', 'Tibati', 'Banyo'],
    marketNote: 'Cattle, maize and groundnut are cheap here — good protein on a budget.',
    climate: 'highland',
  },
  {
    id: 'Centre',
    capital: 'Yaoundé',
    cities: ['Yaoundé', 'Mbalmayo', 'Bafia', 'Obala', 'Eseka'],
    marketNote: 'Mfoundi and Mokolo markets carry cassava sticks, plantain and leafy greens daily.',
    climate: 'forest',
  },
  {
    id: 'East',
    capital: 'Bertoua',
    cities: ['Bertoua', 'Batouri', 'Yokadouma', 'Abong-Mbang'],
    marketNote: 'Forest produce (okok, bush mango, plantain) is abundant and inexpensive.',
    climate: 'forest',
  },
  {
    id: 'Far North',
    capital: 'Maroua',
    cities: ['Maroua', 'Kousseri', 'Mokolo', 'Yagoua'],
    marketNote: 'Millet, sorghum, moringa and dried fish are the budget staples here.',
    climate: 'sahel',
  },
  {
    id: 'Littoral',
    capital: 'Douala',
    cities: ['Douala', 'Nkongsamba', 'Edéa', 'Loum'],
    marketNote: 'Fish and plantain are affordable around Bonabéri and New Bell markets.',
    climate: 'coastal',
  },
  {
    id: 'North',
    capital: 'Garoua',
    cities: ['Garoua', 'Guider', 'Figuil', 'Pitoa'],
    marketNote: 'Rice, groundnut and beef are local and cheap — lean protein is reachable.',
    climate: 'savannah',
  },
  {
    id: 'North West',
    capital: 'Bamenda',
    cities: ['Bamenda', 'Kumbo', 'Wum', 'Mbengwi'],
    marketNote: 'Njama-njama, koki beans and maize are widely available at low cost.',
    climate: 'highland',
  },
  {
    id: 'South',
    capital: 'Ebolowa',
    cities: ['Ebolowa', 'Kribi', 'Sangmélima', 'Ambam'],
    marketNote: 'Cassava, plantain and coastal fish keep meal costs low.',
    climate: 'forest',
  },
  {
    id: 'South West',
    capital: 'Buea',
    cities: ['Buea', 'Limbe', 'Kumba', 'Mamfe'],
    marketNote: 'Eru, water fufu and fresh fish from Limbe are affordable protein sources.',
    climate: 'coastal',
  },
  {
    id: 'West',
    capital: 'Bafoussam',
    cities: ['Bafoussam', 'Bangangté', 'Dschang', 'Mbouda'],
    marketNote: 'Highlands: macabo/taro, beans, maize and huckleberry (folong) are cheapest here.',
    climate: 'highland',
  },
];

export const REGION_LABEL = (id: CameroonRegion) => id;

export const CURRENCIES: Array<{ code: CurrencyCode; label: string; symbol: string }> = [
  { code: 'XAF', label: 'Central African CFA franc', symbol: 'FCFA' },
  { code: 'NGN', label: 'Nigerian naira', symbol: '₦' },
  { code: 'USD', label: 'US dollar', symbol: '$' },
  { code: 'EUR', label: 'Euro', symbol: '€' },
  { code: 'GBP', label: 'British pound', symbol: '£' },
  { code: 'GHS', label: 'Ghanaian cedi', symbol: '₵' },
  { code: 'KES', label: 'Kenyan shilling', symbol: 'KSh' },
  { code: 'CAD', label: 'Canadian dollar', symbol: 'C$' },
];

/**
 * Monthly-income thresholds used to derive an affordability tier.
 * [lowMax, mediumMax] — anything above mediumMax is "high".
 */
export const INCOME_THRESHOLDS: Record<CurrencyCode, [number, number]> = {
  XAF: [60_000, 200_000],
  NGN: [150_000, 500_000],
  USD: [100, 350],
  EUR: [90, 320],
  GBP: [80, 280],
  GHS: [1_200, 4_000],
  KES: [13_000, 45_000],
  CAD: [140, 480],
};

export function incomeTier(amount: number, currency: CurrencyCode): IncomeTier {
  const [lowMax, mediumMax] = INCOME_THRESHOLDS[currency] ?? INCOME_THRESHOLDS.XAF;
  if (amount <= lowMax) return 'low';
  if (amount <= mediumMax) return 'medium';
  return 'high';
}

/** Which food cost tiers a user can afford (FR-016, FR-017). */
export function affordableCostTiers(tier: IncomeTier): number[] {
  if (tier === 'low') return [1];
  if (tier === 'medium') return [1, 2];
  return [1, 2, 3];
}

export const INCOME_TIER_LABEL: Record<IncomeTier, string> = {
  low: 'Budget',
  medium: 'Moderate',
  high: 'Comfortable',
};

export const INCOME_TIER_HELP: Record<IncomeTier, string> = {
  low: 'Foods under ~1,500 FCFA per portion, mostly from local markets.',
  medium: 'Everyday staples plus occasional fish, chicken or dairy.',
  high: 'Full range including premium protein and imported items.',
};
