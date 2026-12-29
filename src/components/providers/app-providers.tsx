'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import type {
  AppState,
  BodyMeasurement,
  CoachMessage,
  CompetitionGoal,
  DiaryEntry,
  Exercise,
  FoodItem,
  MealLog,
  MealPlanTemplate,
  RecoveryLog,
  RoutineItem,
  SleepLog,
  TransformationPhoto,
  UserProfile,
  WaterLog,
  WorkoutPlanDay,
  WorkoutSession,
} from '@/types';
import { createInitialAppState } from '@/data/defaults';
import { buildExerciseMap, getAllExercises } from '@/data/exercises';
import { SYSTEM_FOODS } from '@/data/foods';
import { computeSessionMetrics } from '@/lib/calculations';
import { loadPersistedState, loadWorkoutDraft, savePersistedState, saveWorkoutDraft } from '@/lib/indexeddb';
import { generateId, getCurrentDayName, todayISO } from '@/lib/utils';
import { isSupabaseConfigured } from '@/lib/supabase/client';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  type: ToastType;
}

interface AppContextValue {
  state: AppState;
  hydrated: boolean;
  nowMs: number;
  today: string;
  dayName: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  supabaseEnabled: boolean;
  isOnline: boolean;
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
  allExercises: Exercise[];
  exerciseMap: Map<string, Exercise>;
  allFoods: FoodItem[];
  toasts: ToastItem[];
  pushToast: (title: string, type?: ToastType, description?: string) => void;
  dismissToast: (id: string) => void;

  // Profile & settings
  updateProfile: (patch: Partial<UserProfile>) => void;

  // Plans & Exercises
  updatePlanDay: (dayId: string, updater: (day: WorkoutPlanDay) => WorkoutPlanDay) => void;
  addCustomExercise: (ex: Exercise) => void;
  saveExerciseNote: (exerciseId: string, note: string, preferredMachineId?: string) => void;

  // Live Workout Session
  startWorkoutSession: (planDay?: WorkoutPlanDay, customTitle?: string) => WorkoutSession;
  updateActiveSession: (updater: (session: WorkoutSession) => WorkoutSession) => void;
  pauseActiveSession: () => void;
  resumeActiveSession: () => void;
  finishActiveSession: (energyLevel?: number, sessionNotes?: string) => WorkoutSession | null;
  cancelActiveSession: () => void;
  deleteWorkoutSession: (sessionId: string) => void;

  // Nutrition & Foods
  addCustomFood: (food: FoodItem) => void;
  addMealLog: (log: Omit<MealLog, 'id' | 'loggedAt'>) => void;
  deleteMealLog: (id: string) => void;
  saveMealPlanTemplate: (template: MealPlanTemplate) => void;
  deleteMealPlanTemplate: (id: string) => void;

  // Water, Sleep, Recovery
  addWaterLog: (amountMl: number, logDate?: string) => void;
  deleteWaterLog: (id: string) => void;
  upsertSleepLog: (log: Omit<SleepLog, 'id'>) => void;
  deleteSleepLog: (id: string) => void;
  addRecoveryLog: (log: Omit<RecoveryLog, 'id'>) => void;

  // Body & Gallery & Diary
  addMeasurement: (m: Omit<BodyMeasurement, 'id'>) => void;
  deleteMeasurement: (id: string) => void;
  addPhoto: (p: Omit<TransformationPhoto, 'id'>) => void;
  deletePhoto: (id: string) => void;
  addDiaryEntry: (entry: Omit<DiaryEntry, 'id' | 'createdAt'>) => void;
  deleteDiaryEntry: (id: string) => void;

  // Routine
  setActualRoutine: (items: RoutineItem[]) => void;
  setSuggestedRoutine: (items: RoutineItem[]) => void;
  approveSuggestedRoutine: () => void;
  toggleRoutineCompletion: (itemId: string, date?: string) => void;

  // Coach & Competition
  appendCoachMessage: (msg: CoachMessage) => void;
  clearCoachMessages: () => void;
  updateCompetition: (patch: Partial<CompetitionGoal>) => void;

  // Backup / Reset
  importFullState: (incoming: AppState) => void;
  resetAllLocalData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => createInitialAppState());
  const [hydrated, setHydrated] = useState(false);
  const [nowMs, setNowMs] = useState(0);
  const [isOnline, setIsOnline] = useState(true);
  const [theme, setThemeState] = useState<'dark' | 'light'>('light');
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const supabaseEnabled = isSupabaseConfigured();

  const pushToast = useCallback((title: string, type: ToastType = 'success', description?: string) => {
    const id = generateId();
    setToasts((prev) => [...prev.slice(-3), { id, title, description, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const setTheme = useCallback((next: 'dark' | 'light') => {
    setThemeState(next);
    try {
      localStorage.setItem('siddh-os-color-scheme', next);
      const meta = document.querySelector('meta[name="color-scheme"]');
      if (meta) meta.setAttribute('content', next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Hydrate persisted state from IndexedDB + register service worker
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const storedTheme = localStorage.getItem('siddh-os-color-scheme');
        if (storedTheme === 'light' || storedTheme === 'dark') {
          setThemeState(storedTheme);
        }
      } catch {
        // Ignore
      }

      const [saved, draft] = await Promise.all([loadPersistedState(), loadWorkoutDraft()]);
      if (!active) return;

      if (saved) {
        const fallback = createInitialAppState();
        setState({
          ...fallback,
          ...saved,
          profile: { ...fallback.profile, ...saved.profile },
          plans: saved.plans?.length ? saved.plans : fallback.plans,
          actualRoutine: saved.actualRoutine?.length ? saved.actualRoutine : fallback.actualRoutine,
          suggestedRoutine: saved.suggestedRoutine?.length ? saved.suggestedRoutine : fallback.suggestedRoutine,
          mealPlanTemplates: saved.mealPlanTemplates?.length ? saved.mealPlanTemplates : fallback.mealPlanTemplates,
          activeSession: draft ?? saved.activeSession ?? null,
        });
      } else if (draft) {
        setState((prev) => ({ ...prev, activeSession: draft }));
      }
      setHydrated(true);
      setNowMs(Date.now());
    })();

    if (typeof window !== 'undefined') {
      setIsOnline(navigator.onLine);
      const handleOnline = () => setIsOnline(true);
      const handleOffline = () => setIsOnline(false);
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);

      if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production' && !window.location.hostname.endsWith('github.io')) {
        navigator.serviceWorker.register('/sw.js').catch(() => undefined);
      }
      return () => {
        active = false;
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      };
    }
    return () => {
      active = false;
    };
  }, []);

  // Debounced auto-save to IndexedDB
  useEffect(() => {
    if (!hydrated) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      void savePersistedState(state);
    }, 220);
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [state, hydrated]);

  // Immediate draft auto-save for active workout session (crash/offline safety)
  useEffect(() => {
    if (!hydrated) return;
    void saveWorkoutDraft(state.activeSession);
  }, [state.activeSession, hydrated]);

  const allExercises = useMemo(() => getAllExercises(state.customExercises), [state.customExercises]);
  const exerciseMap = useMemo(() => buildExerciseMap(state.customExercises), [state.customExercises]);
  const allFoods = useMemo(() => [...SYSTEM_FOODS, ...state.customFoods], [state.customFoods]);
  const today = useMemo(
    () => (nowMs > 0 ? todayISO(state.profile.timezone) : '2026-12-29'),
    [nowMs, state.profile.timezone]
  );
  const dayName = useMemo(
    () => (nowMs > 0 ? getCurrentDayName(state.profile.timezone) : 'Monday'),
    [nowMs, state.profile.timezone]
  );

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch, updatedAt: new Date().toISOString() },
    }));
  }, []);

  const updatePlanDay = useCallback((dayId: string, updater: (day: WorkoutPlanDay) => WorkoutPlanDay) => {
    setState((prev) => ({
      ...prev,
      plans: prev.plans.map((d) => (d.id === dayId ? updater(d) : d)),
    }));
  }, []);

  const addCustomExercise = useCallback((ex: Exercise) => {
    setState((prev) => ({
      ...prev,
      customExercises: [...prev.customExercises, { ...ex, isCustom: true }],
    }));
  }, []);

  const saveExerciseNote = useCallback((exerciseId: string, note: string, preferredMachineId?: string) => {
    setState((prev) => ({
      ...prev,
      exerciseNotes: {
        ...prev.exerciseNotes,
        [exerciseId]: {
          exerciseId,
          note,
          preferredMachineId,
          updatedAt: new Date().toISOString(),
        },
      },
    }));
  }, []);

  const startWorkoutSession = useCallback(
    (planDay?: WorkoutPlanDay, customTitle?: string): WorkoutSession => {
      const enabledExercises = planDay
        ? planDay.exercises.filter((e) => e.isEnabled).sort((a, b) => a.sortOrder - b.sortOrder)
        : [];

      const sessionExercises = enabledExercises.map((pe, idx) => {
        const seId = generateId();
        const sets = [];
        // Optional warmup rows (uncompleted)
        for (let w = 0; w < (pe.warmupSets || 0); w++) {
          sets.push({
            id: generateId(),
            sessionExerciseId: seId,
            setNumber: sets.length + 1,
            setType: 'warmup' as const,
            weightKg: 0,
            weightMeasurementType: 'total' as const,
            side: 'both' as const,
            independentReps: pe.targetRepMin,
            assistedReps: 0,
            failedReps: 0,
            assistanceLevel: 'none' as const,
            completed: false,
          });
        }
        // Working sets
        for (let i = 0; i < pe.targetSets; i++) {
          sets.push({
            id: generateId(),
            sessionExerciseId: seId,
            setNumber: sets.length + 1,
            setType: 'working' as const,
            weightKg: 0,
            weightMeasurementType: 'total' as const,
            side: 'both' as const,
            independentReps: pe.targetRepMin,
            assistedReps: 0,
            failedReps: 0,
            assistanceLevel: 'none' as const,
            completed: false,
          });
        }
        return {
          id: seId,
          exerciseId: pe.exerciseId,
          sortOrder: idx + 1,
          targetSets: pe.targetSets,
          targetRepMin: pe.targetRepMin,
          targetRepMax: pe.targetRepMax,
          restSeconds: pe.restSeconds,
          isSkipped: false,
          notes: pe.notes,
          sets,
        };
      });

      const session: WorkoutSession = {
        id: generateId(),
        planId: planDay?.id,
        title: customTitle || planDay?.title || 'Freestyle Workout',
        dayOfWeek: planDay?.dayOfWeek || 'Monday',
        status: 'active',
        startedAt: new Date().toISOString(),
        totalPausedMs: 0,
        exercises: sessionExercises,
        totalWorkingSets: 0,
        totalIndependentReps: 0,
        totalAssistedReps: 0,
        totalFailedReps: 0,
        independentVolumeKg: 0,
        assistedNominalVolumeKg: 0,
        totalNominalVolumeKg: 0,
        synced: false,
      };

      setState((prev) => ({ ...prev, activeSession: session }));
      return session;
    },
    []
  );

  const updateActiveSession = useCallback((updater: (session: WorkoutSession) => WorkoutSession) => {
    setState((prev) => {
      if (!prev.activeSession) return prev;
      const updated = updater(prev.activeSession);
      const metrics = computeSessionMetrics(updated, prev.profile.currentWeightKg);
      return {
        ...prev,
        activeSession: {
          ...updated,
          totalWorkingSets: metrics.totalWorkingSets,
          totalIndependentReps: metrics.totalIndependentReps,
          totalAssistedReps: metrics.totalAssistedReps,
          totalFailedReps: metrics.totalFailedReps,
          independentVolumeKg: metrics.independentVolumeKg,
          assistedNominalVolumeKg: metrics.assistedNominalVolumeKg,
          totalNominalVolumeKg: metrics.totalNominalVolumeKg,
        },
      };
    });
  }, []);

  const pauseActiveSession = useCallback(() => {
    setState((prev) => {
      if (!prev.activeSession || prev.activeSession.status !== 'active') return prev;
      return {
        ...prev,
        activeSession: {
          ...prev.activeSession,
          status: 'paused',
          pausedAt: new Date().toISOString(),
        },
      };
    });
  }, []);

  const resumeActiveSession = useCallback(() => {
    setState((prev) => {
      if (!prev.activeSession || prev.activeSession.status !== 'paused') return prev;
      const extraPause = prev.activeSession.pausedAt
        ? Math.max(0, Date.now() - new Date(prev.activeSession.pausedAt).getTime())
        : 0;
      return {
        ...prev,
        activeSession: {
          ...prev.activeSession,
          status: 'active',
          pausedAt: undefined,
          totalPausedMs: (prev.activeSession.totalPausedMs || 0) + extraPause,
        },
      };
    });
  }, []);

  const finishActiveSession = useCallback(
    (energyLevel?: number, sessionNotes?: string): WorkoutSession | null => {
      let finished: WorkoutSession | null = null;
      setState((prev) => {
        if (!prev.activeSession) return prev;
        const nowIso = new Date().toISOString();
        const extraPause =
          prev.activeSession.status === 'paused' && prev.activeSession.pausedAt
            ? Math.max(0, Date.now() - new Date(prev.activeSession.pausedAt).getTime())
            : 0;
        const totalPausedMs = (prev.activeSession.totalPausedMs || 0) + extraPause;
        const durationSeconds = Math.max(
          0,
          Math.floor((Date.now() - new Date(prev.activeSession.startedAt).getTime() - totalPausedMs) / 1000)
        );
        const metrics = computeSessionMetrics(prev.activeSession, prev.profile.currentWeightKg);
        finished = {
          ...prev.activeSession,
          status: 'completed',
          pausedAt: undefined,
          totalPausedMs,
          finishedAt: nowIso,
          durationSeconds,
          energyLevel,
          sessionNotes,
          totalWorkingSets: metrics.totalWorkingSets,
          totalIndependentReps: metrics.totalIndependentReps,
          totalAssistedReps: metrics.totalAssistedReps,
          totalFailedReps: metrics.totalFailedReps,
          independentVolumeKg: metrics.independentVolumeKg,
          assistedNominalVolumeKg: metrics.assistedNominalVolumeKg,
          totalNominalVolumeKg: metrics.totalNominalVolumeKg,
          restTimerEndAt: undefined,
        };
        return {
          ...prev,
          activeSession: null,
          sessions: [finished, ...prev.sessions],
        };
      });
      return finished;
    },
    []
  );

  const cancelActiveSession = useCallback(() => {
    setState((prev) => ({ ...prev, activeSession: null }));
  }, []);

  const deleteWorkoutSession = useCallback((sessionId: string) => {
    setState((prev) => ({ ...prev, sessions: prev.sessions.filter((s) => s.id !== sessionId) }));
  }, []);

  const addCustomFood = useCallback((food: FoodItem) => {
    setState((prev) => ({ ...prev, customFoods: [...prev.customFoods, { ...food, isCustom: true }] }));
  }, []);

  const addMealLog = useCallback((log: Omit<MealLog, 'id' | 'loggedAt'>) => {
    setState((prev) => ({
      ...prev,
      mealLogs: [{ ...log, id: generateId(), loggedAt: new Date().toISOString() }, ...prev.mealLogs],
    }));
  }, []);

  const deleteMealLog = useCallback((id: string) => {
    setState((prev) => ({ ...prev, mealLogs: prev.mealLogs.filter((m) => m.id !== id) }));
  }, []);

  const saveMealPlanTemplate = useCallback((template: MealPlanTemplate) => {
    setState((prev) => {
      const exists = prev.mealPlanTemplates.some((t) => t.id === template.id);
      const next = exists
        ? prev.mealPlanTemplates.map((t) => (t.id === template.id ? template : template.isActive ? { ...t, isActive: false } : t))
        : [
            ...prev.mealPlanTemplates.map((t) => (template.isActive ? { ...t, isActive: false } : t)),
            template,
          ];
      return { ...prev, mealPlanTemplates: next };
    });
  }, []);

  const deleteMealPlanTemplate = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      mealPlanTemplates: prev.mealPlanTemplates.filter((t) => t.id !== id),
    }));
  }, []);

  const addWaterLog = useCallback((amountMl: number, logDate?: string) => {
    setState((prev) => ({
      ...prev,
      waterLogs: [
        {
          id: generateId(),
          logDate: logDate || todayISO(prev.profile.timezone),
          amountMl,
          loggedAt: new Date().toISOString(),
        },
        ...prev.waterLogs,
      ],
    }));
  }, []);

  const deleteWaterLog = useCallback((id: string) => {
    setState((prev) => ({ ...prev, waterLogs: prev.waterLogs.filter((w) => w.id !== id) }));
  }, []);

  const upsertSleepLog = useCallback((log: Omit<SleepLog, 'id'>) => {
    setState((prev) => {
      const existingIdx = prev.sleepLogs.findIndex((s) => s.logDate === log.logDate);
      if (existingIdx >= 0) {
        const copy = [...prev.sleepLogs];
        copy[existingIdx] = { ...copy[existingIdx], ...log };
        return { ...prev, sleepLogs: copy };
      }
      return {
        ...prev,
        sleepLogs: [{ ...log, id: generateId() }, ...prev.sleepLogs].sort((a, b) =>
          b.logDate.localeCompare(a.logDate)
        ),
      };
    });
  }, []);

  const deleteSleepLog = useCallback((id: string) => {
    setState((prev) => ({ ...prev, sleepLogs: prev.sleepLogs.filter((s) => s.id !== id) }));
  }, []);

  const addRecoveryLog = useCallback((log: Omit<RecoveryLog, 'id'>) => {
    setState((prev) => ({
      ...prev,
      recoveryLogs: [{ ...log, id: generateId() }, ...prev.recoveryLogs].sort((a, b) =>
        b.logDate.localeCompare(a.logDate)
      ),
    }));
  }, []);

  const addMeasurement = useCallback((m: Omit<BodyMeasurement, 'id'>) => {
    setState((prev) => ({
      ...prev,
      profile:
        typeof m.weightKg === 'number' && m.weightKg > 0
          ? { ...prev.profile, currentWeightKg: m.weightKg, updatedAt: new Date().toISOString() }
          : prev.profile,
      measurements: [{ ...m, id: generateId() }, ...prev.measurements].sort((a, b) =>
        b.measuredDate.localeCompare(a.measuredDate)
      ),
    }));
  }, []);

  const deleteMeasurement = useCallback((id: string) => {
    setState((prev) => ({ ...prev, measurements: prev.measurements.filter((m) => m.id !== id) }));
  }, []);

  const addPhoto = useCallback((p: Omit<TransformationPhoto, 'id'>) => {
    setState((prev) => ({
      ...prev,
      photos: [{ ...p, id: generateId() }, ...prev.photos],
    }));
  }, []);

  const deletePhoto = useCallback((id: string) => {
    setState((prev) => ({ ...prev, photos: prev.photos.filter((p) => p.id !== id) }));
  }, []);

  const addDiaryEntry = useCallback((entry: Omit<DiaryEntry, 'id' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      diaryEntries: [{ ...entry, id: generateId(), createdAt: new Date().toISOString() }, ...prev.diaryEntries],
    }));
  }, []);

  const deleteDiaryEntry = useCallback((id: string) => {
    setState((prev) => ({ ...prev, diaryEntries: prev.diaryEntries.filter((d) => d.id !== id) }));
  }, []);

  const setActualRoutine = useCallback((items: RoutineItem[]) => {
    setState((prev) => ({ ...prev, actualRoutine: items }));
  }, []);

  const setSuggestedRoutine = useCallback((items: RoutineItem[]) => {
    setState((prev) => ({ ...prev, suggestedRoutine: items }));
  }, []);

  const approveSuggestedRoutine = useCallback(() => {
    setState((prev) => ({
      ...prev,
      actualRoutine: prev.suggestedRoutine.map((item, idx) => ({
        ...item,
        id: generateId(),
        routineType: 'actual' as const,
        sortOrder: idx + 1,
      })),
    }));
  }, []);

  const toggleRoutineCompletion = useCallback((itemId: string, date?: string) => {
    setState((prev) => {
      const key = date || todayISO(prev.profile.timezone);
      const current = prev.routineCompletions[key] || [];
      const exists = current.includes(itemId);
      const next = exists ? current.filter((i) => i !== itemId) : [...current, itemId];
      return {
        ...prev,
        routineCompletions: { ...prev.routineCompletions, [key]: next },
      };
    });
  }, []);

  const appendCoachMessage = useCallback((msg: CoachMessage) => {
    setState((prev) => ({ ...prev, coachMessages: [...prev.coachMessages, msg] }));
  }, []);

  const clearCoachMessages = useCallback(() => {
    setState((prev) => ({ ...prev, coachMessages: [] }));
  }, []);

  const updateCompetition = useCallback((patch: Partial<CompetitionGoal>) => {
    setState((prev) => ({ ...prev, competition: { ...prev.competition, ...patch } }));
  }, []);

  const importFullState = useCallback((incoming: AppState) => {
    setState(incoming);
  }, []);

  const resetAllLocalData = useCallback(() => {
    setState(createInitialAppState());
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      hydrated,
      nowMs,
      today,
      dayName,
      supabaseEnabled,
      isOnline,
      theme,
      setTheme,
      allExercises,
      exerciseMap,
      allFoods,
      toasts,
      pushToast,
      dismissToast,
      updateProfile,
      updatePlanDay,
      addCustomExercise,
      saveExerciseNote,
      startWorkoutSession,
      updateActiveSession,
      pauseActiveSession,
      resumeActiveSession,
      finishActiveSession,
      cancelActiveSession,
      deleteWorkoutSession,
      addCustomFood,
      addMealLog,
      deleteMealLog,
      saveMealPlanTemplate,
      deleteMealPlanTemplate,
      addWaterLog,
      deleteWaterLog,
      upsertSleepLog,
      deleteSleepLog,
      addRecoveryLog,
      addMeasurement,
      deleteMeasurement,
      addPhoto,
      deletePhoto,
      addDiaryEntry,
      deleteDiaryEntry,
      setActualRoutine,
      setSuggestedRoutine,
      approveSuggestedRoutine,
      toggleRoutineCompletion,
      appendCoachMessage,
      clearCoachMessages,
      updateCompetition,
      importFullState,
      resetAllLocalData,
    }),
    [
      state,
      hydrated,
      nowMs,
      today,
      dayName,
      supabaseEnabled,
      isOnline,
      theme,
      setTheme,
      allExercises,
      exerciseMap,
      allFoods,
      toasts,
      pushToast,
      dismissToast,
      updateProfile,
      updatePlanDay,
      addCustomExercise,
      saveExerciseNote,
      startWorkoutSession,
      updateActiveSession,
      pauseActiveSession,
      resumeActiveSession,
      finishActiveSession,
      cancelActiveSession,
      deleteWorkoutSession,
      addCustomFood,
      addMealLog,
      deleteMealLog,
      saveMealPlanTemplate,
      deleteMealPlanTemplate,
      addWaterLog,
      deleteWaterLog,
      upsertSleepLog,
      deleteSleepLog,
      addRecoveryLog,
      addMeasurement,
      deleteMeasurement,
      addPhoto,
      deletePhoto,
      addDiaryEntry,
      deleteDiaryEntry,
      setActualRoutine,
      setSuggestedRoutine,
      approveSuggestedRoutine,
      toggleRoutineCompletion,
      appendCoachMessage,
      clearCoachMessages,
      updateCompetition,
      importFullState,
      resetAllLocalData,
    ]
  );

  return (
    <MotionConfig reducedMotion="user">
      <AppContext.Provider value={value}>{children}</AppContext.Provider>
    </MotionConfig>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProviders');
  return ctx;
}
