export type MuscleGroup =
  | 'Upper Chest'
  | 'Middle Chest'
  | 'Lower Chest'
  | 'Lats'
  | 'Upper Back'
  | 'Middle Back'
  | 'Lower Back'
  | 'Traps'
  | 'Front Delts'
  | 'Lateral Delts'
  | 'Rear Delts'
  | 'Biceps'
  | 'Triceps'
  | 'Forearms'
  | 'Quadriceps'
  | 'Hamstrings'
  | 'Glutes'
  | 'Calves'
  | 'Abdominals'
  | 'Obliques'
  | 'Core';

export type DayOfWeek =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

export type SetType =
  | 'warmup'
  | 'working'
  | 'top_set'
  | 'back_off'
  | 'drop_set'
  | 'superset'
  | 'bodyweight'
  | 'assisted'
  | 'timed';

export type WeightMeasurementType =
  | 'total'
  | 'per_dumbbell'
  | 'per_side'
  | 'bar_plus_plates'
  | 'machine_stack'
  | 'bodyweight';

export type SideType = 'both' | 'left' | 'right';
export type AssistanceLevel = 'none' | 'light' | 'moderate' | 'heavy';
export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type MechanicsType = 'Compound' | 'Isolation';
export type DietType = 'veg' | 'egg' | 'non_veg' | 'dairy' | 'supplement';
export type PoseType =
  | 'front_relaxed'
  | 'side_relaxed'
  | 'back_relaxed'
  | 'front_double_bicep'
  | 'side_chest'
  | 'back_double_bicep'
  | 'most_muscular'
  | 'abs_and_thigh';

export interface UserProfile {
  name: string;
  gender: 'male' | 'female' | 'other';
  currentWeightKg: number;
  heightCm: number;
  heightConfirmed: boolean;
  targetWeight1Kg: number;
  targetWeight2Kg: number;
  primaryGoal: string;
  longTermGoal: string;
  trainingExperience: 'unconfirmed' | 'beginner' | 'novice' | 'intermediate' | 'advanced';
  trainingFrequencyDays: number;
  restDay: DayOfWeek;
  dietPreference: string;
  currentMealsPerDay: number;
  dietBudget: string;
  equipmentNotes: string;
  currentInjuries: string;
  absTrainingStarted: boolean;
  weightUnit: 'kg' | 'lb';
  lengthUnit: 'cm' | 'in';
  volumeUnit: 'L' | 'oz';
  currency: string;
  timezone: string;
  language: 'en' | 'hinglish';
  dailyCalorieTarget: number;
  dailyProteinTargetG: number;
  dailyCarbTargetG: number;
  dailyFatTargetG: number;
  dailyWaterTargetL: number;
  dailySleepTargetH: number;
  onboardingCompleted: boolean;
  remindersEnabled: boolean;
  updatedAt: string;
}

export interface Exercise {
  id: string;
  name: string;
  altNames: string[];
  primaryMuscles: MuscleGroup[];
  secondaryMuscles: MuscleGroup[];
  equipment: string;
  difficulty: DifficultyLevel;
  mechanics: MechanicsType;
  recommendedRepRange: string;
  recommendedSets: number;
  restSeconds: number;
  isUnilateral?: boolean;
  isBodyweight?: boolean;
  isAssistedMachine?: boolean;
  setupInstructions: string;
  executionSteps: string[];
  bodyPositioning: string;
  gripPositioning: string;
  breathingTechnique: string;
  rangeOfMotion: string;
  tempoControl: string;
  commonMistakes: string[];
  safetyConsiderations: string[];
  alternatives: string[];
  hinglishSummary: string;
  isCustom?: boolean;
}

export interface ExerciseNote {
  exerciseId: string;
  note: string;
  preferredMachineId?: string;
  updatedAt: string;
}

export interface WorkoutPlanExercise {
  id: string;
  exerciseId: string;
  sortOrder: number;
  targetSets: number;
  targetRepMin: number;
  targetRepMax: number;
  warmupSets: number;
  restSeconds: number;
  isOptionalCore?: boolean;
  isEnabled: boolean;
  notes?: string;
}

export interface WorkoutPlanDay {
  id: string;
  dayOfWeek: DayOfWeek;
  dayIndex: number; // 0=Mon .. 6=Sun
  title: string;
  focus: string;
  isRestDay: boolean;
  notes?: string;
  exercises: WorkoutPlanExercise[];
}

export interface WorkoutSet {
  id: string;
  sessionExerciseId: string;
  setNumber: number;
  setType: SetType;
  weightKg: number;
  weightMeasurementType: WeightMeasurementType;
  machineIdentifier?: string;
  side: SideType;
  bodyweightKg?: number;
  addedWeightKg?: number;
  assistanceWeightKg?: number;
  independentReps: number;
  assistedReps: number;
  failedReps: number;
  durationSeconds?: number;
  rir?: number;
  rpe?: number;
  restSeconds?: number;
  formQuality?: number; // 1-5
  painDiscomfort?: string;
  assistanceLevel: AssistanceLevel;
  spotterNotes?: string;
  notes?: string;
  completed: boolean;
  completedAt?: string;
}

export interface SessionExercise {
  id: string;
  exerciseId: string;
  sortOrder: number;
  targetSets: number;
  targetRepMin: number;
  targetRepMax: number;
  restSeconds: number;
  isSkipped: boolean;
  replacedFromExerciseId?: string;
  notes?: string;
  sets: WorkoutSet[];
}

export interface WorkoutSession {
  id: string;
  planId?: string;
  title: string;
  dayOfWeek: DayOfWeek;
  status: 'active' | 'paused' | 'completed' | 'cancelled';
  startedAt: string;
  pausedAt?: string;
  totalPausedMs: number;
  finishedAt?: string;
  durationSeconds?: number;
  energyLevel?: number;
  sessionNotes?: string;
  exercises: SessionExercise[];
  // Rest timer persistence
  restTimerEndAt?: string;
  restTimerDurationSec?: number;
  // Computed totals
  totalWorkingSets: number;
  totalIndependentReps: number;
  totalAssistedReps: number;
  totalFailedReps: number;
  independentVolumeKg: number;
  assistedNominalVolumeKg: number;
  totalNominalVolumeKg: number;
  synced?: boolean;
}

export interface FoodItem {
  id: string;
  name: string;
  category: string;
  dietType: DietType;
  servingLabel: string;
  servingGrams: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  estimatedCostInr: number;
  isCustom?: boolean;
}

export interface MealLog {
  id: string;
  logDate: string; // YYYY-MM-DD
  mealSlot: string;
  foodName: string;
  foodId?: string;
  servings: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  costInr: number;
  loggedAt: string;
}

export interface MealPlanItem {
  foodId: string;
  foodName: string;
  servings: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  costInr: number;
}

export interface MealPlanSlot {
  id: string;
  label: string;
  time: string;
  items: MealPlanItem[];
}

export interface MealPlanTemplate {
  id: string;
  name: string;
  description: string;
  slots: MealPlanSlot[];
  isActive: boolean;
  createdAt: string;
}

export interface WaterLog {
  id: string;
  logDate: string;
  amountMl: number;
  loggedAt: string;
}

export interface SleepLog {
  id: string;
  logDate: string;
  bedtime: string; // HH:MM
  wakeTime: string; // HH:MM
  durationHours: number;
  quality: number; // 1-5
  notes?: string;
}

export interface RecoveryLog {
  id: string;
  logDate: string;
  soreness: number; // 1-5
  stress: number; // 1-5
  energy: number; // 1-5
  motivation: number; // 1-5
  jointPainNotes?: string;
  notes?: string;
}

export interface BodyMeasurement {
  id: string;
  measuredDate: string;
  weightKg?: number;
  neckCm?: number;
  shouldersCm?: number;
  chestCm?: number;
  waistCm?: number;
  hipsCm?: number;
  leftArmCm?: number;
  rightArmCm?: number;
  leftForearmCm?: number;
  rightForearmCm?: number;
  leftThighCm?: number;
  rightThighCm?: number;
  leftCalfCm?: number;
  rightCalfCm?: number;
  bodyFatEstimatePct?: number;
  notes?: string;
}

export interface TransformationPhoto {
  id: string;
  takenDate: string;
  pose: PoseType;
  dataUrl?: string; // local fallback
  storagePath?: string; // supabase private storage
  weightKg?: number;
  notes?: string;
}

export interface DiaryEntry {
  id: string;
  entryDate: string;
  title: string;
  content: string;
  mood: string;
  energy: number;
  hunger: number;
  digestion: number;
  tags: string[];
  createdAt: string;
}

export interface RoutineItem {
  id: string;
  routineType: 'actual' | 'suggested';
  timeLabel: string;
  startTime: string; // HH:MM
  endTime?: string;
  title: string;
  category: 'sleep' | 'meal' | 'hydration' | 'study' | 'travel' | 'workout' | 'recovery' | 'personal';
  isFixed: boolean;
  sortOrder: number;
  reminderEnabled: boolean;
  notes?: string;
}

export interface ScheduleGeneratorInput {
  freeTimeNotes: string;
  studyStart: string;
  studyEnd: string;
  workCommitments: string;
  travelDurationMin: number;
  mealPrepAvailability: 'low' | 'moderate' | 'high';
  preferredMealCount: number;
  gymStart: string;
  gymEnd: string;
  currentBedtime: string;
  targetBedtime: string;
  wakeTime: string;
  foodPreferences: string;
  budget: string;
  weekendActivities: string;
  healthLimitations: string;
  trainingExperience: string;
  equipment: string;
}

export interface PersonalRecord {
  exerciseId: string;
  exerciseName: string;
  bestWeightKg: number;
  bestWeightReps: number;
  bestEstimated1RMKg: number;
  bestSetVolumeKg: number;
  bestTotalRepsSingleSet: number;
  achievedAt: string;
}

export interface CoachMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  source: 'local-engine' | 'gemini' | 'openai';
}

export interface CompetitionGoal {
  targetYear: number;
  targetFederation: string;
  division: string;
  phases: Array<{
    id: string;
    name: string;
    startDate: string;
    endDate: string;
    targetWeightKg: number;
    strategy: string;
    status: 'upcoming' | 'active' | 'completed';
  }>;
  mandatoryPosesDone: Record<string, boolean>;
  notes: string;
}

export interface AppState {
  profile: UserProfile;
  plans: WorkoutPlanDay[];
  customExercises: Exercise[];
  exerciseNotes: Record<string, ExerciseNote>;
  sessions: WorkoutSession[];
  activeSession: WorkoutSession | null;
  customFoods: FoodItem[];
  mealLogs: MealLog[];
  mealPlanTemplates: MealPlanTemplate[];
  waterLogs: WaterLog[];
  sleepLogs: SleepLog[];
  recoveryLogs: RecoveryLog[];
  measurements: BodyMeasurement[];
  photos: TransformationPhoto[];
  diaryEntries: DiaryEntry[];
  actualRoutine: RoutineItem[];
  suggestedRoutine: RoutineItem[];
  routineCompletions: Record<string, string[]>; // date -> itemIds
  coachMessages: CoachMessage[];
  competition: CompetitionGoal;
}
