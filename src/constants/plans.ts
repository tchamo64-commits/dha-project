import type { PlanId } from '@/types';

export interface PlanDefinition {
  id: PlanId;
  name: string;
  priceXAF: number;
  priceUSD: number;
  period: 'month' | 'year';
  months: number;
  badge?: string;
  highlight?: boolean;
  features: string[];
}

/**
 * FR-022 / FR-025 / FR-026.
 * Prices are demo values — replace with the tariffs you publish for Cameroon.
 */
export const PLANS: PlanDefinition[] = [
  {
    id: 'monthly',
    name: 'Monthly Premium',
    priceXAF: 2_000,
    priceUSD: 3.5,
    period: 'month',
    months: 1,
    features: [
      'Everything in Free',
      'Full 7-day meal plan built around your region & budget',
      'Complete exercise programme with weekly progression',
      'Unlimited BMI history and trend insights',
      'Export your health report (PDF/CSV)',
      'Priority advice refresh',
    ],
  },
  {
    id: 'annual',
    name: 'Annual Premium',
    priceXAF: 20_000,
    priceUSD: 35,
    period: 'year',
    months: 12,
    badge: 'Save 17%',
    highlight: true,
    features: [
      'Everything in Monthly Premium',
      '2 months free compared with monthly billing',
      'Automatic yearly renewal (FR-026)',
      'Early access to new features',
    ],
  },
];

export const FREE_FEATURES = [
  'BMI calculation and WHO classification',
  'Top 3 affordable food suggestions for your region',
  'Top 2 exercise suggestions suited to your BMI',
  'Medical history storage',
  'Basic BMI history (last 5 entries)',
];

export const MOBILE_MONEY_PROVIDERS = [
  { id: 'mtn_momo', label: 'MTN Mobile Money', hint: 'Dial *126# to approve' },
  { id: 'orange_money', label: 'Orange Money', hint: 'Dial #150*47# to approve' },
] as const;

export type PaymentProviderId = (typeof MOBILE_MONEY_PROVIDERS)[number]['id'];
