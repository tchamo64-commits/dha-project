import React, { createContext, useContext, useMemo, useState } from 'react';
import { Stack } from 'expo-router';
import { useAppTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import type { CameroonRegion, CurrencyCode, MedicalConditionId } from '@/types';

export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'high';

export interface OnboardingDraft {
  age: string;
  height: string;
  weight: string;
  goal: 'lose' | 'maintain' | 'gain';
  activityLevel: ActivityLevel;
  conditions: MedicalConditionId[];
  customConditions: string[];
  familyHistory: string;
  region: CameroonRegion | null;
  city: string;
  income: string;
  currency: CurrencyCode;
}

interface OnboardingContextValue {
  draft: OnboardingDraft;
  update: (patch: Partial<OnboardingDraft>) => void;
  toggleCondition: (id: MedicalConditionId) => void;
  reset: () => void;
}

const OnboardingContext = createContext<OnboardingContextValue | undefined>(undefined);

export function useOnboarding(): OnboardingContextValue {
  const context = useContext(OnboardingContext);
  if (!context) throw new Error('useOnboarding must be used inside the onboarding layout');
  return context;
}

export default function OnboardingLayout() {
  const { colors } = useAppTheme();
  const { health } = useAuth();

  // Prefill when the user is editing an existing profile.
  const initial: OnboardingDraft = useMemo(
    () => ({
      age: health ? String(health.age) : '',
      height: health ? String(health.height) : '',
      weight: health ? String(health.weight) : '',
      goal: health?.goal ?? 'maintain',
      activityLevel: health?.activityLevel ?? 'light',
      conditions: health?.medicalHistory?.conditions ?? [],
      customConditions: health?.medicalHistory?.customConditions ?? [],
      familyHistory: health?.medicalHistory?.familyHistory ?? '',
      region: health?.location?.region ?? null,
      city: health?.location?.city ?? '',
      income: health?.incomeLevel ? String(health.incomeLevel.amount) : '',
      currency: health?.incomeLevel?.currency ?? 'XAF',
    }),
    [health]
  );

  const [draft, setDraft] = useState<OnboardingDraft>(initial);

  const update = (patch: Partial<OnboardingDraft>) => setDraft((current) => ({ ...current, ...patch }));

  const toggleCondition = (id: MedicalConditionId) =>
    setDraft((current) => ({
      ...current,
      conditions: current.conditions.includes(id)
        ? current.conditions.filter((c) => c !== id)
        : [...current.conditions, id],
    }));

  const reset = () => setDraft(initial);

  const value = useMemo(
    () => ({ draft, update, toggleCondition, reset }),
    [draft, update, toggleCondition, reset]
  );

  return (
    <OnboardingContext.Provider value={value}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'slide_from_right',
        }}
      />
    </OnboardingContext.Provider>
  );
}
