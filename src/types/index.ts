/**
 * Domain types for the Daily Health Assistant (DHA).
 * Field names mirror the Firestore schema defined in the SRS (section 6.1).
 */

export type BmiCategory = 'Underweight' | 'Normal' | 'Overweight' | 'Obese';

export type IncomeTier = 'low' | 'medium' | 'high';

export type CurrencyCode = 'XAF' | 'NGN' | 'USD' | 'EUR' | 'GBP' | 'GHS' | 'KES' | 'CAD';

export type CameroonRegion =
  | 'Adamawa'
  | 'Centre'
  | 'East'
  | 'Far North'
  | 'Littoral'
  | 'North'
  | 'North West'
  | 'South'
  | 'South West'
  | 'West';

/** FR-012: predefined antecedent checkboxes. */
export type MedicalConditionId =
  | 'diabetes'
  | 'heart_disease'
  | 'hypertension'
  | 'cancer'
  | 'allergies'
  | 'surgery'
  | 'mental_health'
  | 'kidney_disease'
  | 'asthma'
  | 'pregnancy';

export interface MedicalHistory {
  conditions: MedicalConditionId[];
  /** FR-013: free-text conditions added by the user. */
  customConditions: string[];
  /** Free-text family ancestry / notes (FR-011). */
  familyHistory?: string;
  notes?: string;
}

export interface LocationInfo {
  region: CameroonRegion;
  city?: string;
  /** Captured from GPS only when the user allows it (FR-014 fallback = manual). */
  coordinates?: { latitude: number; longitude: number } | null;
}

export interface IncomeInfo {
  amount: number;
  currency: CurrencyCode;
  /** Derived from `amount` + `currency` using the thresholds table. */
  tier: IncomeTier;
  period: 'month';
}

/** users/{uid} */
export interface UserProfile {
  userId: string;
  name: string;
  email: string;
  phone?: string;
  photoURL?: string | null;
  createdAt: number;
  updatedAt?: number;
  subscriptionStatus: SubscriptionStatus;
  twoFactorEnabled: boolean;
  onboardingComplete: boolean;
  role: 'user' | 'admin';
  /** NF-008 / docs/GDPR: recorded consent timestamp. */
  consentAcceptedAt?: number | null;
  preferences?: {
    theme?: 'light' | 'dark' | 'system';
    language?: 'en' | 'fr';
    notificationsEnabled?: boolean;
  };
}

/** healthData/{uid} — current snapshot (latest values). */
export interface HealthData {
  userId: string;
  age: number;
  height: number; // cm
  weight: number; // kg
  bmi: number;
  bmiClassification: BmiCategory;
  medicalHistory: MedicalHistory;
  incomeLevel: IncomeInfo;
  location: LocationInfo;
  goal?: 'lose' | 'maintain' | 'gain';
  activityLevel?: 'sedentary' | 'light' | 'moderate' | 'high';
  lastUpdated: number;
}

/** users/{uid}/bmiHistory/{id} — FR-027 BMI tracking. */
export interface BmiRecord {
  id?: string;
  userId: string;
  bmi: number;
  weight: number;
  height: number;
  bmiClassification: BmiCategory;
  recordedAt: number;
}

export type SubscriptionStatus = 'free' | 'premium' | 'expired' | 'pending';

export type PlanId = 'monthly' | 'annual';

/** subscriptions/{uid} */
export interface Subscription {
  userId: string;
  planType: PlanId;
  status: SubscriptionStatus;
  startDate: number;
  endDate: number;
  paymentStatus: 'none' | 'pending' | 'paid' | 'failed';
  provider?: 'mtn_momo' | 'orange_money' | 'campay' | 'manual';
  reference?: string;
  amount?: number;
  currency?: CurrencyCode;
  autoRenew?: boolean;
}

export type CostTier = 1 | 2 | 3; // 1 = budget, 2 = moderate, 3 = premium

export interface FoodItem {
  id: string;
  name: string;
  localName?: string;
  /** Which regional staples this belongs to (empty = nationwide). */
  regions: CameroonRegion[];
  costTier: CostTier;
  caloriesPer100g: number;
  tags: Array<'protein' | 'carb' | 'vegetable' | 'fruit' | 'fat' | 'fiber' | 'low_gi' | 'high_gi'>;
  /** Conditions that make this item a *good* fit. */
  goodFor?: MedicalConditionId[];
  /** Conditions that make this item a *poor* fit. */
  avoidFor?: MedicalConditionId[];
  whereToBuy?: string;
  note?: string;
}

export type IntensityLevel = 'low' | 'moderate' | 'high';

export interface ExerciseItem {
  id: string;
  name: string;
  bmiSuitability: BmiCategory[];
  ageRange: [number, number];
  requiredResources: Array<'none' | 'space' | 'shoes' | 'mat' | 'gym' | 'bike' | 'pool'>;
  intensityLevel: IntensityLevel;
  durationMinutes: number;
  caloriesEstimate: number;
  goodFor?: MedicalConditionId[];
  avoidFor?: MedicalConditionId[];
  instructions?: string;
}

/** advice/{adviceId} */
export interface AdviceRecord {
  adviceId: string;
  userId: string;
  bmiCategory: BmiCategory;
  bmi: number;
  medicalConditions: string[];
  feedingAdvice: string[];
  exerciseAdvice: string[];
  aiGenerated: boolean;
  incomeTier: IncomeTier;
  region: CameroonRegion;
  foodSuggestions: Array<Pick<FoodItem, 'id' | 'name' | 'localName' | 'costTier'>>;
  exerciseSuggestions: Array<Pick<ExerciseItem, 'id' | 'name' | 'intensityLevel' | 'durationMinutes'>>;
  createdAt: number;
}

/** Derived, presentation-ready advice bundle. */
export interface AdviceBundle extends Omit<AdviceRecord, 'adviceId' | 'userId' | 'createdAt'> {
  headline: string;
  summary: string;
  warnings: string[];
  premiumLocked: boolean;
  weeklyPlan?: WeeklyPlanDay[];
}

export interface WeeklyPlanDay {
  day: string;
  breakfast: string;
  lunch: string;
  dinner: string;
  snack?: string;
  activity: string;
}

/** 2FA challenge doc (see services/twoFactor.service.ts). */
export interface TwoFactorChallenge {
  uid: string;
  channel: 'sms' | 'email';
  destination: string;
  codeHash: string;
  expiresAt: number;
  attempts: number;
  consumed: boolean;
  createdAt: number;
}

export interface MedicalDocument {
  id: string;
  name: string;
  url: string;
  path: string;
  contentType?: string;
  size?: number;
  uploadedAt: number;
}

export interface AppError {
  code: string;
  message: string;
  userMessage: string;
}
