import type { AppState, DayOfWeek } from '@/types';
import { formatNumber } from './utils';

export interface RecapEntry {
  id: string;
  label: string;
  detail: string;
  href: string;
  ctaLabel?: string;
}

export interface DayRecap {
  dateISO: string;
  dayName: DayOfWeek;
  score: number; // 0..100
  done: RecapEntry[];
  missed: RecapEntry[];
  isEmpty: boolean;
}

export function getOffsetDateISO(nowMs: number, offsetDays: number, timezone = 'Asia/Kolkata'): {
  iso: string;
  dayName: DayOfWeek;
} {
  const target = new Date(nowMs + offsetDays * 86400_000);
  try {
    const iso = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(target);
    const dayName = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      weekday: 'long',
    }).format(target) as DayOfWeek;
    return { iso, dayName };
  } catch {
    const days: DayOfWeek[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return {
      iso: target.toISOString().slice(0, 10),
      dayName: days[target.getDay()],
    };
  }
}

export function computeDayRecap(
  state: AppState,
  dateISO: string,
  dayName: DayOfWeek
): DayRecap {
  const { profile } = state;
  const done: RecapEntry[] = [];
  const missed: RecapEntry[] = [];

  // 1. Workout check
  const planDay = state.plans.find((p) => p.dayOfWeek === dayName);
  const completedWorkouts = state.sessions.filter(
    (s) => s.status === 'completed' && s.startedAt.slice(0, 10) === dateISO
  );
  if (planDay?.isRestDay) {
    done.push({
      id: 'workout',
      label: 'Rest Day',
      detail: completedWorkouts.length > 0 ? 'Bonus session logged!' : 'Scheduled recovery respected',
      href: '/recovery',
    });
  } else if (completedWorkouts.length > 0) {
    const s = completedWorkouts[0];
    done.push({
      id: 'workout',
      label: s.title,
      detail: `${s.totalWorkingSets} sets · ${s.totalIndependentReps} indep reps · ${formatNumber(s.independentVolumeKg)} kg`,
      href: '/history',
    });
  } else {
    missed.push({
      id: 'workout',
      label: planDay ? `Workout: ${planDay.title}` : 'Workout not logged',
      detail: 'Skipped or not logged yet — stay consistent today',
      href: '/workout',
      ctaLabel: 'Train',
    });
  }

  // 2. Nutrition check
  const meals = state.mealLogs.filter((m) => m.logDate === dateISO);
  const kcal = Math.round(meals.reduce((s, m) => s + m.calories, 0));
  const protein = Math.round(meals.reduce((s, m) => s + m.proteinG, 0));
  if (meals.length > 0 && protein >= Math.round(profile.dailyProteinTargetG * 0.85)) {
    done.push({
      id: 'nutrition',
      label: `Fuel Logged`,
      detail: `${kcal} kcal · ${protein}g protein`,
      href: '/nutrition',
    });
  } else if (meals.length > 0) {
    const gap = Math.max(0, profile.dailyProteinTargetG - protein);
    missed.push({
      id: 'nutrition',
      label: `Protein short by ${gap}g`,
      detail: `Logged ${kcal} kcal / ${protein}g of ${profile.dailyProteinTargetG}g`,
      href: '/nutrition',
      ctaLabel: 'Add Meal',
    });
  } else {
    missed.push({
      id: 'nutrition',
      label: 'Meals not logged',
      detail: `Target: ${profile.dailyCalorieTarget} kcal · ${profile.dailyProteinTargetG}g protein`,
      href: '/nutrition',
      ctaLabel: 'Log Meal',
    });
  }

  // 3. Water check
  const waterMl = state.waterLogs
    .filter((w) => w.logDate === dateISO)
    .reduce((s, w) => s + w.amountMl, 0);
  const waterGoalMl = Math.round(profile.dailyWaterTargetL * 1000);
  if (waterMl >= Math.round(waterGoalMl * 0.8)) {
    done.push({
      id: 'water',
      label: `Hydration`,
      detail: `${(waterMl / 1000).toFixed(2)} L / ${profile.dailyWaterTargetL} L`,
      href: '/water',
    });
  } else if (waterMl > 0) {
    missed.push({
      id: 'water',
      label: `Water short by ${((waterGoalMl - waterMl) / 1000).toFixed(2)} L`,
      detail: `Had ${(waterMl / 1000).toFixed(2)} L of ${profile.dailyWaterTargetL} L`,
      href: '/water',
      ctaLabel: 'Add Water',
    });
  } else {
    missed.push({
      id: 'water',
      label: 'Water not logged',
      detail: `Goal: ${profile.dailyWaterTargetL} L`,
      href: '/water',
      ctaLabel: 'Log Water',
    });
  }

  // 4. Sleep check
  const sleep = state.sleepLogs.find((s) => s.logDate === dateISO);
  if (sleep && sleep.durationHours >= 6.5) {
    done.push({
      id: 'sleep',
      label: `Sleep`,
      detail: `${sleep.durationHours.toFixed(1)} h (${sleep.bedtime} → ${sleep.wakeTime})`,
      href: '/sleep',
    });
  } else if (sleep) {
    missed.push({
      id: 'sleep',
      label: `Short sleep (${sleep.durationHours.toFixed(1)} h)`,
      detail: `Aim for ${profile.dailySleepTargetH} h — sleep earlier tonight`,
      href: '/sleep',
      ctaLabel: 'Log Sleep',
    });
  } else {
    missed.push({
      id: 'sleep',
      label: 'Sleep not logged',
      detail: 'Track bedtime & wake time to guide recovery',
      href: '/sleep',
      ctaLabel: 'Add Sleep',
    });
  }

  // 5. Weight / Measurement check (bonus tracker)
  const weightLog = state.measurements.find((m) => m.measuredDate === dateISO && m.weightKg);
  if (weightLog) {
    done.push({
      id: 'weight',
      label: 'Weigh-in',
      detail: `${weightLog.weightKg} kg logged`,
      href: '/measurements',
    });
  } else {
    missed.push({
      id: 'weight',
      label: 'Weigh-in missed',
      detail: 'Quick morning weight check keeps lean bulk on track',
      href: '/measurements',
      ctaLabel: 'Log Weight',
    });
  }

  // 6. Routine checklist
  const completedRoutine = state.routineCompletions[dateISO] || [];
  const totalRoutine = state.actualRoutine.length;
  if (completedRoutine.length > 0 && completedRoutine.length >= totalRoutine) {
    done.push({
      id: 'routine',
      label: 'Daily Routine',
      detail: `All ${totalRoutine}/${totalRoutine} blocks done`,
      href: '/routine',
    });
  } else if (completedRoutine.length > 0) {
    missed.push({
      id: 'routine',
      label: `${totalRoutine - completedRoutine.length} routine block(s) missed`,
      detail: `Completed ${completedRoutine.length}/${totalRoutine}`,
      href: '/routine',
      ctaLabel: 'Review',
    });
  }

  const totalChecks = done.length + missed.length;
  const nonRestDone = done.filter((d) => d.id !== 'workout' || !planDay?.isRestDay).length;
  const isEmpty =
    completedWorkouts.length === 0 &&
    meals.length === 0 &&
    waterMl === 0 &&
    !sleep &&
    !weightLog &&
    completedRoutine.length === 0 &&
    nonRestDone === 0;

  const score = totalChecks > 0 ? Math.round((done.length / totalChecks) * 100) : 0;

  return {
    dateISO,
    dayName,
    score,
    done,
    missed,
    isEmpty,
  };
}
