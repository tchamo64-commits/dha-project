import type { BmiCategory } from '@/types';

/**
 * FR-009: BMI = weight(kg) / (height(m))^2
 * Height is supplied in cm, so we convert with height/100.
 */
export function calculateBmi(weightKg: number, heightCm: number): number {
  if (!weightKg || !heightCm || heightCm <= 0) return 0;
  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);
  return Math.round(bmi * 10) / 10; // 1 decimal place (section 6.2)
}

/** FR-010 / Appendix A: WHO classification. */
export function classifyBmi(bmi: number): BmiCategory {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
}

export function bmiSubclass(bmi: number): string | null {
  if (bmi >= 30 && bmi < 35) return 'Obese class I';
  if (bmi >= 35 && bmi < 40) return 'Obese class II';
  if (bmi >= 40) return 'Obese class III';
  if (bmi >= 18.5 && bmi < 25) return 'Healthy range';
  return null;
}

/** Weight range that would put the user in the WHO "Normal" band. */
export function healthyWeightRange(heightCm: number): { min: number; max: number } {
  const heightM = heightCm / 100;
  return {
    min: Math.round(18.5 * heightM * heightM * 10) / 10,
    max: Math.round(24.9 * heightM * heightM * 10) / 10,
  };
}

export function weightToHealthyRange(
  weightKg: number,
  heightCm: number
): { direction: 'lose' | 'gain' | 'maintain'; deltaKg: number } {
  const { min, max } = healthyWeightRange(heightCm);
  if (weightKg > max) return { direction: 'lose', deltaKg: Math.round((weightKg - max) * 10) / 10 };
  if (weightKg < min) return { direction: 'gain', deltaKg: Math.round((min - weightKg) * 10) / 10 };
  return { direction: 'maintain', deltaKg: 0 };
}

/** Progress 0..1 across the 15–40 BMI axis, for gauges. */
export function bmiToProgress(bmi: number): number {
  const min = 15;
  const max = 40;
  return Math.min(1, Math.max(0, (bmi - min) / (max - min)));
}

export const BMI_CATEGORY_INFO: Record<
  BmiCategory,
  { label: string; range: string; description: string; tone: 'accent' | 'primary' | 'secondary' | 'danger' }
> = {
  Underweight: {
    label: 'Underweight',
    range: 'BMI < 18.5',
    description: 'Below the WHO healthy band. Focus on nutrient-dense, calorie-rich meals.',
    tone: 'accent',
  },
  Normal: {
    label: 'Normal weight',
    range: 'BMI 18.5 – 24.9',
    description: 'Within the WHO healthy band. Keep the routine that is working.',
    tone: 'primary',
  },
  Overweight: {
    label: 'Overweight',
    range: 'BMI 25 – 29.9',
    description: 'Above the healthy band. A moderate deficit plus daily movement helps.',
    tone: 'secondary',
  },
  Obese: {
    label: 'Obese',
    range: 'BMI ≥ 30',
    description: 'Well above the healthy band. Low-impact activity and guided nutrition first.',
    tone: 'danger',
  },
};
