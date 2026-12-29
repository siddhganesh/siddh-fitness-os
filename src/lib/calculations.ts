import type {
  BodyMeasurement,
  Exercise,
  MuscleGroup,
  PersonalRecord,
  RecoveryLog,
  SleepLog,
  WorkoutSession,
  WorkoutSet,
} from '@/types';

/**
 * Compute effective load lifted for a single set (in kg).
 * - For `per_dumbbell`: multiplies by 2 when side === 'both' so load reflects both dumbbells.
 * - For `per_side` (barbell/machine plate loaded): records entered value carefully.
 * - For `bodyweight`: uses (bodyweightKg + addedWeightKg - assistanceWeightKg).
 * - For assisted pull-up machines: distinguishes assistanceWeightKg from lifted weight.
 */
export function getEffectiveSetLoadKg(set: WorkoutSet, userBodyweightKg = 56): number {
  if (set.setType === 'bodyweight' || set.weightMeasurementType === 'bodyweight') {
    const bw = set.bodyweightKg ?? userBodyweightKg;
    const added = set.addedWeightKg ?? set.weightKg ?? 0;
    const assistance = set.assistanceWeightKg ?? 0;
    return Math.max(0, bw + added - assistance);
  }
  if (set.assistanceWeightKg && set.assistanceWeightKg > 0 && set.weightKg === 0) {
    const bw = set.bodyweightKg ?? userBodyweightKg;
    return Math.max(0, bw - set.assistanceWeightKg);
  }
  if (set.weightMeasurementType === 'per_dumbbell' && set.side === 'both') {
    return set.weightKg * 2;
  }
  return Math.max(0, set.weightKg);
}

/**
 * Computes Epley estimated 1RM strictly from INDEPENDENT repetitions.
 * Never pass assisted repetitions to this function.
 */
export function estimate1RM(weightKg: number, independentReps: number): number {
  if (weightKg <= 0 || independentReps <= 0) return 0;
  if (independentReps === 1) return Math.round(weightKg * 10) / 10;
  return Math.round(weightKg * (1 + independentReps / 30) * 10) / 10;
}

export interface SessionMetrics {
  totalWorkingSets: number;
  totalWarmupSets: number;
  totalIndependentReps: number;
  totalAssistedReps: number;
  totalFailedReps: number;
  totalCompletedReps: number;
  independentVolumeKg: number;
  assistedNominalVolumeKg: number;
  totalNominalVolumeKg: number;
}

export function computeSetMetrics(set: WorkoutSet, userBodyweightKg = 56) {
  const loadKg = getEffectiveSetLoadKg(set, userBodyweightKg);
  const independentReps = Math.max(0, set.independentReps || 0);
  const assistedReps = Math.max(0, set.assistedReps || 0);
  const failedReps = Math.max(0, set.failedReps || 0);
  const independentVolumeKg = Math.round(loadKg * independentReps * 10) / 10;
  const assistedNominalVolumeKg = Math.round(loadKg * assistedReps * 10) / 10;
  return {
    loadKg,
    independentReps,
    assistedReps,
    failedReps,
    totalCompletedReps: independentReps + assistedReps,
    independentVolumeKg,
    assistedNominalVolumeKg,
    totalNominalVolumeKg: independentVolumeKg + assistedNominalVolumeKg,
  };
}

export function computeSessionMetrics(
  session: Pick<WorkoutSession, 'exercises'>,
  userBodyweightKg = 56
): SessionMetrics {
  let totalWorkingSets = 0;
  let totalWarmupSets = 0;
  let totalIndependentReps = 0;
  let totalAssistedReps = 0;
  let totalFailedReps = 0;
  let independentVolumeKg = 0;
  let assistedNominalVolumeKg = 0;

  for (const ex of session.exercises) {
    for (const set of ex.sets) {
      if (!set.completed) continue;
      const m = computeSetMetrics(set, userBodyweightKg);
      if (set.setType === 'warmup') {
        totalWarmupSets += 1;
        continue;
      }
      totalWorkingSets += 1;
      totalIndependentReps += m.independentReps;
      totalAssistedReps += m.assistedReps;
      totalFailedReps += m.failedReps;
      independentVolumeKg += m.independentVolumeKg;
      assistedNominalVolumeKg += m.assistedNominalVolumeKg;
    }
  }

  return {
    totalWorkingSets,
    totalWarmupSets,
    totalIndependentReps,
    totalAssistedReps,
    totalFailedReps,
    totalCompletedReps: totalIndependentReps + totalAssistedReps,
    independentVolumeKg: Math.round(independentVolumeKg),
    assistedNominalVolumeKg: Math.round(assistedNominalVolumeKg),
    totalNominalVolumeKg: Math.round(independentVolumeKg + assistedNominalVolumeKg),
  };
}

export function computeElapsedSeconds(session: WorkoutSession, nowMs = Date.now()): number {
  const startMs = new Date(session.startedAt).getTime();
  if (!Number.isFinite(startMs)) return 0;
  if (session.status === 'completed' || session.status === 'cancelled') {
    if (typeof session.durationSeconds === 'number') return session.durationSeconds;
    const endMs = session.finishedAt ? new Date(session.finishedAt).getTime() : nowMs;
    return Math.max(0, Math.floor((endMs - startMs - (session.totalPausedMs || 0)) / 1000));
  }
  const activePauseMs =
    session.status === 'paused' && session.pausedAt
      ? Math.max(0, nowMs - new Date(session.pausedAt).getTime())
      : 0;
  return Math.max(0, Math.floor((nowMs - startMs - (session.totalPausedMs || 0) - activePauseMs) / 1000));
}

/**
 * Compute Personal Records strictly from INDEPENDENT repetitions.
 * Assisted repetitions NEVER qualify for PRs.
 */
export function computePersonalRecords(
  sessions: WorkoutSession[],
  exerciseMap: Map<string, Exercise>,
  userBodyweightKg = 56
): PersonalRecord[] {
  const prMap = new Map<string, PersonalRecord>();

  for (const session of sessions) {
    if (session.status !== 'completed') continue;
    for (const ex of session.exercises) {
      for (const set of ex.sets) {
        if (!set.completed || set.setType === 'warmup') continue;
        // Strict rule: assisted reps never count toward independent records
        if (set.independentReps <= 0 || set.setType === 'assisted') continue;
        if (set.assistanceWeightKg && set.assistanceWeightKg > 0) continue;

        const load = getEffectiveSetLoadKg(set, userBodyweightKg);
        const e1rm = estimate1RM(load, set.independentReps);
        const setVol = load * set.independentReps;
        const achievedAt = set.completedAt || session.finishedAt || session.startedAt;
        const exerciseName = exerciseMap.get(ex.exerciseId)?.name || ex.exerciseId;

        const existing = prMap.get(ex.exerciseId);
        if (!existing) {
          prMap.set(ex.exerciseId, {
            exerciseId: ex.exerciseId,
            exerciseName,
            bestWeightKg: load,
            bestWeightReps: set.independentReps,
            bestEstimated1RMKg: e1rm,
            bestSetVolumeKg: setVol,
            bestTotalRepsSingleSet: set.independentReps,
            achievedAt,
          });
        } else {
          if (load > existing.bestWeightKg || (load === existing.bestWeightKg && set.independentReps > existing.bestWeightReps)) {
            existing.bestWeightKg = load;
            existing.bestWeightReps = set.independentReps;
            existing.achievedAt = achievedAt;
          }
          if (e1rm > existing.bestEstimated1RMKg) {
            existing.bestEstimated1RMKg = e1rm;
          }
          if (setVol > existing.bestSetVolumeKg) {
            existing.bestSetVolumeKg = setVol;
          }
          if (set.independentReps > existing.bestTotalRepsSingleSet) {
            existing.bestTotalRepsSingleSet = set.independentReps;
          }
        }
      }
    }
  }

  return Array.from(prMap.values()).sort((a, b) => b.bestEstimated1RMKg - a.bestEstimated1RMKg);
}

export function getLastExercisePerformance(
  sessions: WorkoutSession[],
  exerciseId: string
): { date: string; sets: WorkoutSet[] } | null {
  const sorted = [...sessions]
    .filter((s) => s.status === 'completed')
    .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());

  for (const s of sorted) {
    const match = s.exercises.find((e) => e.exerciseId === exerciseId && e.sets.some((st) => st.completed));
    if (match) {
      return {
        date: s.startedAt,
        sets: match.sets.filter((st) => st.completed && st.setType !== 'warmup'),
      };
    }
  }
  return null;
}

export interface OverloadRecommendation {
  exerciseId: string;
  exerciseName: string;
  lastWeightKg: number;
  lastIndependentRepsAvg: number;
  lastAssistedRepsTotal: number;
  recommendedWeightKg: number;
  recommendedRepTarget: string;
  action: 'increase_weight' | 'build_reps' | 'consolidate' | 'start_logging';
  reason: string;
}

export function computeOverloadRecommendation(
  exercise: Exercise,
  targetRepMin: number,
  targetRepMax: number,
  sessions: WorkoutSession[]
): OverloadRecommendation {
  const last = getLastExercisePerformance(sessions, exercise.id);
  if (!last || last.sets.length === 0) {
    return {
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      lastWeightKg: 0,
      lastIndependentRepsAvg: 0,
      lastAssistedRepsTotal: 0,
      recommendedWeightKg: 0,
      recommendedRepTarget: `${targetRepMin}–${targetRepMax}`,
      action: 'start_logging',
      reason: 'No completed baseline yet. Choose a crisp weight leaving 2–3 reps in reserve (RIR).',
    };
  }

  const workingSets = last.sets.filter((s) => s.setType !== 'warmup');
  const maxWeight = Math.max(...workingSets.map((s) => s.weightKg));
  const topSets = workingSets.filter((s) => s.weightKg === maxWeight);
  const avgIndep = topSets.reduce((sum, s) => sum + s.independentReps, 0) / topSets.length;
  const totalAssisted = topSets.reduce((sum, s) => sum + s.assistedReps, 0);
  const hasPain = topSets.some((s) => s.painDiscomfort && s.painDiscomfort.trim().length > 0);
  const hitAllTopIndependent = topSets.every((s) => s.independentReps >= targetRepMax && s.assistedReps === 0);

  if (hasPain) {
    return {
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      lastWeightKg: maxWeight,
      lastIndependentRepsAvg: Math.round(avgIndep * 10) / 10,
      lastAssistedRepsTotal: totalAssisted,
      recommendedWeightKg: maxWeight,
      recommendedRepTarget: `${targetRepMin}–${targetRepMax}`,
      action: 'consolidate',
      reason: 'Discomfort was logged last session. Hold or reduce load slightly and prioritize pain-free tempo.',
    };
  }

  if (hitAllTopIndependent && totalAssisted === 0) {
    const inc = exercise.mechanics === 'Compound' ? 2.5 : 1.25;
    return {
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      lastWeightKg: maxWeight,
      lastIndependentRepsAvg: Math.round(avgIndep * 10) / 10,
      lastAssistedRepsTotal: 0,
      recommendedWeightKg: Math.round((maxWeight + inc) * 2) / 2,
      recommendedRepTarget: `${targetRepMin}–${targetRepMax}`,
      action: 'increase_weight',
      reason: `Cleared all ${targetRepMax} reps independently with zero assistance. Add +${inc} kg and build back up from ${targetRepMin}.`,
    };
  }

  if (totalAssisted > 0) {
    return {
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      lastWeightKg: maxWeight,
      lastIndependentRepsAvg: Math.round(avgIndep * 10) / 10,
      lastAssistedRepsTotal: totalAssisted,
      recommendedWeightKg: maxWeight,
      recommendedRepTarget: `${Math.min(targetRepMax, Math.ceil(avgIndep) + 1)} indep`,
      action: 'consolidate',
      reason: `${totalAssisted} assisted rep(s) logged last time. Keep ${maxWeight} kg until every rep is fully independent.`,
    };
  }

  return {
    exerciseId: exercise.id,
    exerciseName: exercise.name,
    lastWeightKg: maxWeight,
    lastIndependentRepsAvg: Math.round(avgIndep * 10) / 10,
    lastAssistedRepsTotal: 0,
    recommendedWeightKg: maxWeight,
    recommendedRepTarget: `${Math.min(targetRepMax, Math.floor(avgIndep) + 1)}–${targetRepMax}`,
    action: 'build_reps',
    reason: `Stay at ${maxWeight} kg and aim to add +1 independent rep per set with controlled lowering.`,
  };
}

export function computeSevenDayAverageWeight(
  measurements: BodyMeasurement[],
  fallbackWeightKg: number
): { avgKg: number | null; count: number; trendKg: number | null } {
  const weights = measurements
    .filter((m) => typeof m.weightKg === 'number' && m.weightKg > 0)
    .sort((a, b) => a.measuredDate.localeCompare(b.measuredDate));

  if (weights.length === 0) {
    return { avgKg: null, count: 0, trendKg: null };
  }
  const latest = weights.slice(-7);
  const avg = latest.reduce((sum, w) => sum + (w.weightKg || 0), 0) / latest.length;
  let trend: number | null = null;
  if (weights.length >= 2) {
    const first = weights[0].weightKg || fallbackWeightKg;
    const last = weights[weights.length - 1].weightKg || fallbackWeightKg;
    trend = Math.round((last - first) * 100) / 100;
  }
  return { avgKg: Math.round(avg * 100) / 100, count: latest.length, trendKg: trend };
}

export function computeWeeklyMuscleSets(
  sessions: WorkoutSession[],
  exerciseMap: Map<string, Exercise>,
  daysBack = 7,
  nowMs = 0
): Record<MuscleGroup, { direct: number; secondary: number; total: number }> {
  const result = {} as Record<MuscleGroup, { direct: number; secondary: number; total: number }>;
  if (nowMs <= 0) return result;
  const cutoff = nowMs - daysBack * 86400_000;

  for (const s of sessions) {
    if (s.status !== 'completed') continue;
    if (new Date(s.startedAt).getTime() < cutoff) continue;
    for (const ex of s.exercises) {
      const def = exerciseMap.get(ex.exerciseId);
      if (!def) continue;
      const workingCount = ex.sets.filter((st) => st.completed && st.setType !== 'warmup').length;
      if (workingCount === 0) continue;
      for (const m of def.primaryMuscles) {
        if (!result[m]) result[m] = { direct: 0, secondary: 0, total: 0 };
        result[m].direct += workingCount;
        result[m].total += workingCount;
      }
      for (const m of def.secondaryMuscles) {
        if (!result[m]) result[m] = { direct: 0, secondary: 0, total: 0 };
        result[m].secondary += workingCount * 0.5;
        result[m].total += workingCount * 0.5;
      }
    }
  }
  return result;
}

export function computeRecoveryScore(
  latestSleep: SleepLog | null,
  latestRecovery: RecoveryLog | null,
  recentSessionsCount: number
): { score: number | null; status: 'Optimal' | 'Good' | 'Moderate' | 'Fatigued' | 'No Data'; summary: string } {
  if (!latestSleep && !latestRecovery) {
    return {
      score: null,
      status: 'No Data',
      summary: 'Log last night’s sleep or a quick readiness check-in to unlock your recovery score.',
    };
  }
  let score = 70;
  if (latestSleep) {
    const durFactor = Math.min(1, latestSleep.durationHours / 8) * 30;
    const qualFactor = (latestSleep.quality / 5) * 15;
    score = durFactor + qualFactor + 25;
  }
  if (latestRecovery) {
    const energyBonus = (latestRecovery.energy / 5) * 15;
    const motivBonus = (latestRecovery.motivation / 5) * 10;
    const sorenessPenalty = ((latestRecovery.soreness - 1) / 4) * 18;
    const stressPenalty = ((latestRecovery.stress - 1) / 4) * 15;
    score = Math.round(score + energyBonus + motivBonus - sorenessPenalty - stressPenalty);
  }
  if (recentSessionsCount >= 6) score -= 5;
  score = Math.max(15, Math.min(100, Math.round(score)));

  if (score >= 82) return { score, status: 'Optimal', summary: 'Primed to train hard and push controlled progression.' };
  if (score >= 66) return { score, status: 'Good', summary: 'Solid recovery. Follow your planned sets with clean RIR.' };
  if (score >= 48) return { score, status: 'Moderate', summary: 'Slightly under-recovered. Prioritize hydration, carbs, and earlier sleep.' };
  return { score, status: 'Fatigued', summary: 'High fatigue signals. Consider capping sets or taking an active recovery session.' };
}

export function computeNavyBodyFatPct(
  heightCm: number,
  neckCm?: number,
  waistCm?: number
): number | null {
  if (!heightCm || !neckCm || !waistCm || waistCm <= neckCm) return null;
  const val = 495 / (1.0324 - 0.19077 * Math.log10(waistCm - neckCm) + 0.15456 * Math.log10(heightCm)) - 450;
  if (!Number.isFinite(val) || val < 3 || val > 55) return null;
  return Math.round(val * 10) / 10;
}

export function computeWorkoutStreak(
  sessions: WorkoutSession[],
  restDayName = 'Sunday',
  nowMs = 0
): number {
  if (nowMs <= 0) return 0;
  const completedDates = new Set(
    sessions.filter((s) => s.status === 'completed').map((s) => s.startedAt.slice(0, 10))
  );
  if (completedDates.size === 0) return 0;

  let streak = 0;
  const cursor = new Date(nowMs);
  for (let i = 0; i < 60; i++) {
    const iso = cursor.toISOString().slice(0, 10);
    const weekday = cursor.toLocaleDateString('en-US', { weekday: 'long' });
    if (completedDates.has(iso)) {
      streak += 1;
    } else if (i === 0) {
      // Today not yet logged doesn't break yesterday's streak
    } else if (weekday === restDayName) {
      // Scheduled rest day preserves streak
    } else {
      break;
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
