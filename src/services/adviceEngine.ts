import { FOODS } from '@/data/foods';
import { EXERCISES } from '@/data/exercises';
import type {
  AdviceBundle,
  ExerciseItem,
  FoodItem,
  HealthData,
  MedicalConditionId,
  WeeklyPlanDay,
} from '@/types';
import { affordableCostTiers, INCOME_TIER_LABEL } from '@/constants/locations';
import { classifyBmi } from '@/utils/bmi';
import { CONDITION_LABEL } from '@/constants/conditions';
import { appConfig } from '@/constants/env';

/**
 * Deterministic advice engine (FR-018 .. FR-021).
 *
 * Inputs: BMI category, medical history, age, income tier, region.
 * Output: affordable local foods + feasible exercise + safety warnings.
 *
 * `aiGenerated` stays false for the rule engine. If you later call a Cloud
 * Function / LLM, generate the text there and flip the flag so the UI can
 * label the source honestly (see services/advice.service.ts).
 */

interface ScoredFood {
  food: FoodItem;
  score: number;
}

interface ScoredExercise {
  exercise: ExerciseItem;
  score: number;
}

function conditionsOf(health: HealthData): MedicalConditionId[] {
  return health.medicalHistory?.conditions ?? [];
}

/** Score + filter foods for affordability, region and medical history. */
export function recommendFoods(health: HealthData, limit: number): FoodItem[] {
  const conditions = conditionsOf(health);
  const tiers = affordableCostTiers(health.incomeLevel.tier);
  const region = health.location.region;
  const category = health.bmiClassification ?? classifyBmi(health.bmi);

  const scored: ScoredFood[] = FOODS.filter((food) => {
    if (!tiers.includes(food.costTier)) return false;
    if (food.avoidFor?.some((c) => conditions.includes(c))) return false;
    return true;
  }).map((food) => {
    let score = 0;

    // Regional staples are cheaper and easier to find.
    if (food.regions.includes(region)) score += 4;
    else if (food.regions.length === 0) score += 1;

    // Medical suitability.
    const goodFor = food.goodFor?.filter((c) => conditions.includes(c)).length ?? 0;
    score += goodFor * 3;

    // BMI-driven macro preferences.
    if (category === 'Underweight') {
      if (food.tags.includes('protein') || food.tags.includes('fat')) score += 3;
      if (food.caloriesPer100g >= 150) score += 2;
    }
    if (category === 'Overweight' || category === 'Obese') {
      if (food.tags.includes('fiber') || food.tags.includes('vegetable')) score += 3;
      if (food.tags.includes('low_gi')) score += 2;
      if (food.caloriesPer100g > 300) score -= 3;
    }
    if (category === 'Normal') {
      if (food.tags.includes('protein') || food.tags.includes('vegetable')) score += 2;
    }

    // Cheaper is always better for the user's wallet (FR-017).
    score += (4 - food.costTier) * 1.5;

    return { food, score };
  });

  scored.sort((a, b) => b.score - a.score || a.food.name.localeCompare(b.food.name));

  // Ensure variety: try to include a protein, a vegetable and a carb.
  const picked: FoodItem[] = [];
  const hasTag = (tag: string) => picked.some((f) => f.tags.includes(tag as never));
  for (const wanted of ['protein', 'vegetable', 'carb', 'fruit'] as const) {
    if (hasTag(wanted)) continue;
    const candidate = scored.find(
      ({ food }) => food.tags.includes(wanted) && !picked.some((p) => p.id === food.id)
    );
    if (candidate) picked.push(candidate.food);
    if (picked.length >= limit) break;
  }
  for (const { food } of scored) {
    if (picked.length >= limit) break;
    if (!picked.some((p) => p.id === food.id)) picked.push(food);
  }
  return picked.slice(0, limit);
}

/** Score + filter exercises for BMI, age, medical history and resources. */
export function recommendExercises(health: HealthData, limit: number): ExerciseItem[] {
  const conditions = conditionsOf(health);
  const category = health.bmiClassification ?? classifyBmi(health.bmi);
  const age = health.age;
  const recovery = conditions.includes('surgery') || conditions.includes('pregnancy');
  const cardiac = conditions.includes('heart_disease') || conditions.includes('hypertension');

  const scored: ScoredExercise[] = EXERCISES.filter((ex) => {
    if (!ex.bmiSuitability.includes(category)) return false;
    if (age < ex.ageRange[0] || age > ex.ageRange[1]) return false;
    if (ex.avoidFor?.some((c) => conditions.includes(c))) return false;
    if (cardiac && ex.intensityLevel === 'high') return false;
    if (recovery && (ex.intensityLevel !== 'low' || ex.requiredResources.includes('pool'))) return false;
    return true;
  }).map((ex) => {
    let score = 0;
    const goodFor = ex.goodFor?.filter((c) => conditions.includes(c)).length ?? 0;
    score += goodFor * 3;

    // No-equipment activities are realistic for most households (FR-021).
    if (ex.requiredResources.length === 0 || ex.requiredResources.includes('none')) score += 2.5;
    if (ex.requiredResources.includes('shoes')) score += 0.5;

    if (category === 'Obese' && ex.intensityLevel === 'low') score += 3;
    if (category === 'Overweight' && ex.intensityLevel === 'moderate') score += 3;
    if (category === 'Normal' && ex.intensityLevel !== 'low') score += 2;
    if (category === 'Underweight' && /strength|squat|band|circuit/i.test(ex.name)) score += 3;
    if (conditions.includes('mental_health') && /walk|dance|yoga|garden/i.test(ex.name)) score += 2;

    return { exercise: ex, score };
  });

  scored.sort((a, b) => b.score - a.score || a.exercise.name.localeCompare(b.exercise.name));
  return scored.slice(0, limit).map((s) => s.exercise);
}

function feedingAdviceFor(health: HealthData, foods: FoodItem[]): string[] {
  const category = health.bmiClassification ?? classifyBmi(health.bmi);
  const conditions = conditionsOf(health);
  const tier = INCOME_TIER_LABEL[health.incomeLevel.tier];
  const advice: string[] = [];

  const categoryLine: Record<typeof category, string> = {
    Underweight:
      'Aim for 3 meals plus 2 snacks a day, each with a protein source — you need a gentle calorie surplus of about 300–500 kcal per day.',
    Normal:
      'Keep the balance you already have: half the plate vegetables, a quarter protein, a quarter whole carbohydrates.',
    Overweight:
      'A deficit of 300–500 kcal per day is enough. Keep portions steady, cut sugary drinks first, and never skip breakfast.',
    Obese:
      'Start with portion control rather than a strict diet: fill half the plate with vegetables, keep oil to one tablespoon per meal.',
  };
  advice.push(categoryLine[category]);

  advice.push(
    `Your ${tier.toLowerCase()} budget in ${health.location.region} means these foods stay affordable: ` +
      foods.slice(0, 4).map((f) => f.localName ?? f.name).join(', ') +
      '.'
  );

  if (conditions.includes('diabetes')) {
    advice.push(
      'Diabetes: choose low-glycaemic staples (beans, greens, millet, whole rice), eat at fixed times, and avoid sugary drinks and fried plantain.'
    );
  }
  if (conditions.includes('hypertension')) {
    advice.push(
      'Hypertension: keep added salt under one teaspoon a day, rinse dried/smoked fish before cooking, and season with garlic, ginger, njama-njama and lemon instead of cubes.'
    );
  }
  if (conditions.includes('heart_disease')) {
    advice.push(
      'Heart health: use less palm oil and fried food, prefer grilled fish or skinless chicken, and add avocado or groundnut in small measured amounts.'
    );
  }
  if (conditions.includes('kidney_disease')) {
    advice.push(
      'Kidney condition: ask your clinician about your protein and salt limits before following these suggestions — kidney needs are highly individual.'
    );
  }
  if (conditions.includes('allergies')) {
    advice.push(
      'Allergies: we filtered out common triggers (shellfish, dairy). Always re-read labels and avoid anything that has caused a reaction before.'
    );
  }
  if (conditions.includes('surgery') || conditions.includes('cancer')) {
    advice.push(
      'Recovery: prioritise protein at every meal (eggs, fish, beans, milk) and small frequent portions if appetite is low.'
    );
  }
  if (conditions.includes('pregnancy')) {
    advice.push(
      'Pregnancy: do not restrict calories. Add iron-rich greens and protein, and follow your antenatal clinic’s guidance over any app advice.'
    );
  }
  if (conditions.includes('mental_health')) {
    advice.push(
      'Mood support: regular meal times, oily fish once or twice a week, and limiting alcohol and energy drinks all help steady energy and mood.'
    );
  }

  const hydration = 'Drink 6–8 glasses of safe water a day; unsweetened foléré or lemon water counts.';
  advice.push(hydration);
  return advice;
}

function exerciseAdviceFor(health: HealthData, exercises: ExerciseItem[]): string[] {
  const category = health.bmiClassification ?? classifyBmi(health.bmi);
  const conditions = conditionsOf(health);
  const advice: string[] = [];

  const weeklyTarget: Record<typeof category, string> = {
    Underweight: 'Start with 2–3 short sessions a week focused on strength, not long cardio — weight gain needs recovery.',
    Normal: 'Aim for 150 minutes of moderate activity per week plus 2 strength sessions.',
    Overweight: 'Aim for 150–200 minutes of moderate activity per week; walking counts, broken into 10-minute blocks.',
    Obese: 'Build up to 20–30 minutes of low-impact movement 5 days a week, and add 2 short strength sessions.',
  };
  advice.push(weeklyTarget[category]);

  advice.push(
    'Start here: ' +
      exercises
        .slice(0, 3)
        .map((e) => `${e.name} (${e.durationMinutes} min)`)
        .join(', ') +
      '.'
  );

  if (conditions.includes('asthma')) {
    advice.push('Asthma: keep your inhaler nearby, warm up slowly, and prefer indoor sessions when dust or harmattan is high.');
  }
  if (conditions.includes('heart_disease')) {
    advice.push('Heart condition: stay at a pace where you can still hold a conversation, and stop immediately if you feel chest pain or dizziness.');
  }
  if (conditions.includes('surgery')) {
    advice.push('Post-surgery: follow your surgeon’s restrictions first — walking and breathing exercises only until cleared.');
  }
  if (conditions.includes('pregnancy')) {
    advice.push('Pregnancy: walking and stretching with clinician approval only; avoid overheating and lying flat on your back after the first trimester.');
  }
  if (health.age >= 60) {
    advice.push('Include balance work (chair support, slow marching) twice a week — it reduces fall risk.');
  }
  advice.push('Any session is better than none: 10 minutes on a busy day still counts toward your weekly target.');
  return advice;
}

function warningsFor(health: HealthData): string[] {
  const conditions = conditionsOf(health);
  const warnings: string[] = [appConfig.disclaimer];
  if (conditions.length) {
    const labels = conditions.map((c) => CONDITION_LABEL[c] ?? c).join(', ');
    warnings.push(
      `Because your record lists ${labels}, treat these suggestions as a starting point and confirm them with your clinician.`
    );
  }
  if (health.bmi >= 35) {
    warnings.push('At this BMI, a supervised programme (clinician or dietitian) is strongly recommended before intense exercise.');
  }
  if (health.bmi < 16.5) {
    warnings.push('A very low BMI can indicate an underlying condition — please see a health professional promptly.');
  }
  return warnings;
}

function buildWeeklyPlan(foods: FoodItem[], exercises: ExerciseItem[]): WeeklyPlanDay[] {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const proteins = foods.filter((f) => f.tags.includes('protein'));
  const carbs = foods.filter((f) => f.tags.includes('carb'));
  const veg = foods.filter((f) => f.tags.includes('vegetable'));
  const fruit = foods.filter((f) => f.tags.includes('fruit'));

  const pick = (arr: FoodItem[], i: number, fallback: string) =>
    arr.length ? (arr[i % arr.length].localName ?? arr[i % arr.length].name) : fallback;

  return days.map((day, i) => ({
    day,
    breakfast:
      i % 2 === 0
        ? `${pick(carbs, i, 'Millet porridge')} + ${pick(fruit, i, 'papaya')}`
        : `${pick(proteins, i, 'eggs')} + ${pick(fruit, i + 1, 'banana')}`,
    lunch: `${pick(carbs, i + 2, 'Plantain')} + ${pick(veg, i, 'njama-njama')} + ${pick(proteins, i + 1, 'beans')}`,
    dinner: `${pick(veg, i + 1, 'vegetable sauce')} + ${pick(proteins, i + 2, 'grilled fish')}`,
    snack: pick(fruit, i + 2, 'guava'),
    activity:
      i === 6
        ? 'Rest or gentle stretching for 10 minutes'
        : `${exercises.length ? exercises[i % exercises.length].name : 'Brisk walking'} — ${
            exercises.length ? exercises[i % exercises.length].durationMinutes : 30
          } min`,
  }));
}

export function buildAdvice(health: HealthData, isPremium: boolean): AdviceBundle {
  const category = health.bmiClassification ?? classifyBmi(health.bmi);
  const conditions = conditionsOf(health);
  const foodLimit = isPremium ? 10 : 3;
  const exerciseLimit = isPremium ? 6 : 2;

  const foods = recommendFoods(health, foodLimit);
  const exercises = recommendExercises(health, exerciseLimit);

  const headlines: Record<typeof category, string> = {
    Underweight: 'Build strength and add nourishing calories',
    Normal: 'Keep your healthy routine going',
    Overweight: 'Small consistent changes move the needle',
    Obese: 'Start gently, protect your joints, stay consistent',
  };

  const summary =
    `Your BMI is ${health.bmi} (${category}). For a ${health.age}-year-old in ${health.location.region} on a ` +
    `${INCOME_TIER_LABEL[health.incomeLevel.tier].toLowerCase()} budget, the plan below uses local foods you can actually buy ` +
    `and movements you can do at home.`;

  return {
    bmiCategory: category,
    bmi: health.bmi,
    medicalConditions: conditions,
    feedingAdvice: feedingAdviceFor(health, foods),
    exerciseAdvice: exerciseAdviceFor(health, exercises),
    aiGenerated: false,
    incomeTier: health.incomeLevel.tier,
    region: health.location.region,
    foodSuggestions: foods.map((f) => ({
      id: f.id,
      name: f.name,
      localName: f.localName,
      costTier: f.costTier,
    })),
    exerciseSuggestions: exercises.map((e) => ({
      id: e.id,
      name: e.name,
      intensityLevel: e.intensityLevel,
      durationMinutes: e.durationMinutes,
    })),
    headline: headlines[category],
    summary,
    warnings: warningsFor(health),
    premiumLocked: !isPremium,
    weeklyPlan: isPremium ? buildWeeklyPlan(recommendFoods(health, 12), recommendExercises(health, 7)) : undefined,
  };
}
