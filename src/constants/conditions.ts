import type { MedicalConditionId } from '@/types';

export interface ConditionMeta {
  id: MedicalConditionId;
  label: string;
  description: string;
  icon: string; // Ionicons name
}

/** FR-012: checkboxes required by the SRS, plus a few high-value extras. */
export const MEDICAL_CONDITIONS: ConditionMeta[] = [
  {
    id: 'diabetes',
    label: 'Diabetes',
    description: 'Type 1, type 2 or gestational — we will favour low-glycaemic meals.',
    icon: 'water-outline',
  },
  {
    id: 'heart_disease',
    label: 'Heart disease',
    description: 'Cardiac condition — lower-saturated-fat food, moderate intensity only.',
    icon: 'heart-outline',
  },
  {
    id: 'hypertension',
    label: 'Hypertension',
    description: 'High blood pressure — we keep salt and processed food low.',
    icon: 'pulse-outline',
  },
  {
    id: 'cancer',
    label: 'Cancer',
    description: 'Current or past treatment — gentle, high-protein, energy-dense options.',
    icon: 'medkit-outline',
  },
  {
    id: 'allergies',
    label: 'Allergies',
    description: 'Food allergies or intolerances — we filter out common triggers.',
    icon: 'alert-circle-outline',
  },
  {
    id: 'surgery',
    label: 'Surgical history',
    description: 'Recent surgery — recovery-friendly movement only.',
    icon: 'bandage-outline',
  },
  {
    id: 'mental_health',
    label: 'Mental health history',
    description: 'Anxiety, depression or similar — routine and movement for mood support.',
    icon: 'happy-outline',
  },
  {
    id: 'kidney_disease',
    label: 'Kidney disease',
    description: 'Renal condition — protein and salt guidance is adjusted.',
    icon: 'funnel-outline',
  },
  {
    id: 'asthma',
    label: 'Asthma',
    description: 'Respiratory condition — we favour indoor and interval-friendly activity.',
    icon: 'cloud-outline',
  },
  {
    id: 'pregnancy',
    label: 'Pregnancy / postnatal',
    description: 'We avoid aggressive deficits and high-impact exercise.',
    icon: 'woman-outline',
  },
];

export const CONDITION_LABEL: Record<MedicalConditionId, string> = MEDICAL_CONDITIONS.reduce(
  (acc, item) => ({ ...acc, [item.id]: item.label }),
  {} as Record<MedicalConditionId, string>
);
