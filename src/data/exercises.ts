import type { Exercise, MuscleGroup } from '@/types';
import { UPPER_EXERCISES } from './exercises-upper';
import { LOWER_CORE_EXERCISES } from './exercises-lower-core';

export const SYSTEM_EXERCISES: Exercise[] = [...UPPER_EXERCISES, ...LOWER_CORE_EXERCISES];

export const ALL_MUSCLE_GROUPS: MuscleGroup[] = [
  'Upper Chest',
  'Middle Chest',
  'Lower Chest',
  'Lats',
  'Upper Back',
  'Middle Back',
  'Lower Back',
  'Traps',
  'Front Delts',
  'Lateral Delts',
  'Rear Delts',
  'Biceps',
  'Triceps',
  'Forearms',
  'Quadriceps',
  'Hamstrings',
  'Glutes',
  'Calves',
  'Abdominals',
  'Obliques',
  'Core',
];

export function buildExerciseMap(customExercises: Exercise[] = []): Map<string, Exercise> {
  const map = new Map<string, Exercise>();
  for (const ex of SYSTEM_EXERCISES) map.set(ex.id, ex);
  for (const ex of customExercises) map.set(ex.id, ex);
  return map;
}

export function getAllExercises(customExercises: Exercise[] = []): Exercise[] {
  return [...SYSTEM_EXERCISES, ...customExercises];
}
