'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Info,
  Pause,
  Play,
  Plus,
  RefreshCw,
  SkipForward,
  SlidersHorizontal,
  Timer,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { Badge, Button, Card, Input, PageHeader, Select, Textarea } from '@/components/ui/primitives';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
  computeElapsedSeconds,
  computeOverloadRecommendation,
  computePersonalRecords,
  computeSetMetrics,
  getLastExercisePerformance,
} from '@/lib/calculations';
import { formatDuration, formatNumber, generateId } from '@/lib/utils';
import type { AssistanceLevel, SetType, SideType, WeightMeasurementType, WorkoutSet } from '@/types';

const SET_TYPES: Array<{ value: SetType; label: string }> = [
  { value: 'working', label: 'Working' },
  { value: 'warmup', label: 'Warm-up' },
  { value: 'top_set', label: 'Top set' },
  { value: 'back_off', label: 'Back-off' },
  { value: 'drop_set', label: 'Drop set' },
  { value: 'superset', label: 'Superset' },
  { value: 'bodyweight', label: 'Bodyweight' },
  { value: 'assisted', label: 'Assisted' },
  { value: 'timed', label: 'Timed set' },
];

const MEASUREMENT_TYPES: Array<{ value: WeightMeasurementType; label: string }> = [
  { value: 'total', label: 'Total load' },
  { value: 'per_dumbbell', label: 'Per dumbbell' },
  { value: 'per_side', label: 'Per side' },
  { value: 'bar_plus_plates', label: 'Bar + plates' },
  { value: 'machine_stack', label: 'Machine stack' },
  { value: 'bodyweight', label: 'Bodyweight' },
];

export default function LiveWorkoutTrackerPage() {
  const router = useRouter();
  const {
    state,
    dayName,
    allExercises,
    exerciseMap,
    startWorkoutSession,
    updateActiveSession,
    pauseActiveSession,
    resumeActiveSession,
    finishActiveSession,
    cancelActiveSession,
    pushToast,
  } = useApp();

  const session = state.activeSession;
  const [elapsedSec, setElapsedSec] = useState(0);
  const [restRemainingSec, setRestRemainingSec] = useState(0);
  const [expandedTech, setExpandedTech] = useState<Record<string, boolean>>({});
  const [expandedSetDetails, setExpandedSetDetails] = useState<Record<string, boolean>>({});
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
  const [finishModalOpen, setFinishModalOpen] = useState(false);
  const [deleteSetTarget, setDeleteSetTarget] = useState<{ seId: string; setId: string } | null>(null);
  const [energyLevel, setEnergyLevel] = useState(4);
  const [sessionNotes, setSessionNotes] = useState('');
  const [addExerciseId, setAddExerciseId] = useState(allExercises[0]?.id || '');
  const [replaceTargetSeId, setReplaceTargetSeId] = useState<string | null>(null);

  // Accurate timestamp-persisted session & rest timers
  useEffect(() => {
    if (!session) return;
    const tick = () => {
      setElapsedSec(computeElapsedSeconds(session));
      if (session.restTimerEndAt) {
        const rem = Math.max(0, Math.ceil((new Date(session.restTimerEndAt).getTime() - Date.now()) / 1000));
        setRestRemainingSec(rem);
      } else {
        setRestRemainingSec(0);
      }
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [session]);

  const prsMap = useMemo(() => {
    const list = computePersonalRecords(state.sessions, exerciseMap, state.profile.currentWeightKg);
    return new Map(list.map((p) => [p.exerciseId, p]));
  }, [state.sessions, exerciseMap, state.profile.currentWeightKg]);

  const startRestTimer = (seconds: number) => {
    updateActiveSession((s) => ({
      ...s,
      restTimerDurationSec: seconds,
      restTimerEndAt: new Date(Date.now() + seconds * 1000).toISOString(),
    }));
  };

  const stopRestTimer = () => {
    updateActiveSession((s) => ({ ...s, restTimerEndAt: undefined, restTimerDurationSec: undefined }));
  };

  const mutateSet = (seId: string, setId: string, updater: (st: WorkoutSet) => WorkoutSet) => {
    updateActiveSession((s) => ({
      ...s,
      exercises: s.exercises.map((ex) =>
        ex.id === seId
          ? { ...ex, sets: ex.sets.map((st) => (st.id === setId ? updater(st) : st)) }
          : ex
      ),
    }));
  };

  const handleCompleteSet = (seId: string, set: WorkoutSet, restSec: number) => {
    const nextDone = !set.completed;
    mutateSet(seId, set.id, (st) => ({
      ...st,
      completed: nextDone,
      completedAt: nextDone ? new Date().toISOString() : undefined,
      restSeconds: nextDone ? restSec : st.restSeconds,
    }));
    if (nextDone) {
      startRestTimer(restSec);
      pushToast(`Set ${set.setNumber} logged`, 'success', `Rest timer set to ${restSec}s.`);
    }
  };

  const handleAddSet = (seId: string) => {
    updateActiveSession((s) => ({
      ...s,
      exercises: s.exercises.map((ex) => {
        if (ex.id !== seId) return ex;
        const prev = ex.sets[ex.sets.length - 1];
        const nextSet: WorkoutSet = {
          id: generateId(),
          sessionExerciseId: seId,
          setNumber: ex.sets.length + 1,
          setType: 'working',
          weightKg: prev?.weightKg ?? 0,
          weightMeasurementType: prev?.weightMeasurementType ?? 'total',
          machineIdentifier: prev?.machineIdentifier,
          side: prev?.side ?? 'both',
          bodyweightKg: prev?.bodyweightKg,
          addedWeightKg: prev?.addedWeightKg,
          assistanceWeightKg: prev?.assistanceWeightKg,
          independentReps: prev?.independentReps ?? ex.targetRepMin,
          assistedReps: 0,
          failedReps: 0,
          assistanceLevel: 'none',
          completed: false,
        };
        return { ...ex, sets: [...ex.sets, nextSet] };
      }),
    }));
  };

  const handleDeleteSetConfirmed = () => {
    if (!deleteSetTarget) return;
    const { seId, setId } = deleteSetTarget;
    updateActiveSession((s) => ({
      ...s,
      exercises: s.exercises.map((ex) =>
        ex.id !== seId
          ? ex
          : {
              ...ex,
              sets: ex.sets
                .filter((st) => st.id !== setId)
                .map((st, idx) => ({ ...st, setNumber: idx + 1 })),
            }
      ),
    }));
    setDeleteSetTarget(null);
    pushToast('Set deleted', 'info');
  };

  const handleFinishConfirmed = () => {
    finishActiveSession(energyLevel, sessionNotes);
    setFinishModalOpen(false);
    pushToast('Workout saved!', 'success', 'Great work, Siddh. Every independent rep is tracked.');
    router.push('/history');
  };

  // No active session — launch picker
  if (!session) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Flagship Session Engine"
          title="Live Workout Tracker"
          subtitle="Auto-saved offline to IndexedDB with timestamp-accurate timers, independent vs assisted rep tracking, unilateral left/right logs, and progressive overload guidance."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.plans
            .filter((p) => !p.isRestDay)
            .map((plan) => {
              const isToday = plan.dayOfWeek === dayName;
              const enabledCount = plan.exercises.filter((e) => e.isEnabled).length;
              return (
                <Card key={plan.id} className={isToday ? 'accent-ring border-[var(--accent-primary)]/40' : ''}>
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant={isToday ? 'lime' : 'neutral'}>
                      {plan.dayOfWeek} {isToday ? '· Today' : ''}
                    </Badge>
                    <span className="text-xs text-[var(--text-secondary)]">{enabledCount} exercises</span>
                  </div>
                  <h2 className="font-display text-2xl font-extrabold uppercase">{plan.title}</h2>
                  <p className="text-xs text-[var(--text-secondary)] mt-1 mb-4">{plan.focus}</p>
                  <Button
                    className="w-full"
                    variant={isToday ? 'primary' : 'secondary'}
                    onClick={() => {
                      startWorkoutSession(plan);
                      pushToast('Session started', 'success', `${plan.title} is live.`);
                    }}
                  >
                    <Play className="h-4 w-4 fill-current" /> Start {plan.dayOfWeek}
                  </Button>
                </Card>
              );
            })}
          <Card className="border-dashed border-[var(--border-strong)] flex flex-col justify-between">
            <div>
              <Badge variant="cyan" className="mb-2">Custom</Badge>
              <h2 className="font-display text-2xl font-extrabold uppercase">Freestyle Session</h2>
              <p className="text-xs text-[var(--text-secondary)] mt-1 mb-4">
                Start blank and add any exercises on the fly from the 151 verified exercises library.
              </p>
            </div>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => startWorkoutSession(undefined, 'Freestyle Training')}
            >
              <Plus className="h-4 w-4" /> Start Blank Session
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-12">
      {/* Sticky Live HUD */}
      <div className="sticky top-14 lg:top-0 z-20 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 bg-[var(--bg-primary)]/92 backdrop-blur-md border-b border-[var(--border-subtle)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  session.status === 'active' ? 'bg-[var(--accent-primary)] animate-live-pulse' : 'bg-[#A16207]'
                }`}
              />
              <h1 className="font-display text-xl sm:text-2xl font-extrabold uppercase truncate">
                {session.title}
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)] mt-0.5 font-mono tabular-nums">
              <span className="inline-flex items-center gap-1 text-[var(--text-primary)] font-semibold">
                <Clock className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                {formatDuration(elapsedSec)}
              </span>
              <span>Sets: {session.totalWorkingSets}</span>
              <span>Indep: {session.totalIndependentReps}</span>
              <span>Asst: {session.totalAssistedReps}</span>
              <span>Vol: {formatNumber(session.independentVolumeKg)} kg</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {session.status === 'active' ? (
              <Button variant="secondary" size="sm" onClick={pauseActiveSession}>
                <Pause className="h-3.5 w-3.5" /> Pause
              </Button>
            ) : (
              <Button variant="cyan" size="sm" onClick={resumeActiveSession}>
                <Play className="h-3.5 w-3.5 fill-current" /> Resume
              </Button>
            )}
            <Button variant="primary" size="sm" onClick={() => setFinishModalOpen(true)}>
              <Check className="h-4 w-4" /> Finish
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 text-[#8F1D2C]"
              aria-label="Cancel workout"
              onClick={() => setCancelConfirmOpen(true)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Rest Timer Bar */}
        {restRemainingSec > 0 && (
          <div className="mt-2.5 flex items-center justify-between gap-3 rounded-xl bg-[var(--accent-secondary)]/12 border border-[var(--accent-secondary)]/30 px-3 py-1.5 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-secondary)] font-mono tabular-nums">
              <Timer className="h-4 w-4" /> REST {formatDuration(restRemainingSec)}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => startRestTimer(restRemainingSec + 30)}
                className="rounded-lg bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] font-semibold hover:text-[var(--accent-primary)] cursor-pointer"
              >
                +30s
              </button>
              <button
                type="button"
                onClick={stopRestTimer}
                className="rounded-lg bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[#8F1D2C] cursor-pointer"
              >
                Skip Rest
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Live Volume & Integrity Summary Card */}
      <Card className="bg-[var(--bg-secondary)] space-y-2">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-center">
          <div className="rounded-xl bg-[var(--bg-card)] p-2.5 border border-[var(--border-subtle)]">
            <p className="text-[10px] uppercase text-[var(--text-secondary)]">Working Sets</p>
            <p className="font-display text-2xl font-bold tabular-nums">{session.totalWorkingSets}</p>
          </div>
          <div className="rounded-xl bg-[var(--bg-card)] p-2.5 border border-[var(--border-subtle)]">
            <p className="text-[10px] uppercase text-[var(--text-secondary)]">Indep Reps</p>
            <p className="font-display text-2xl font-bold tabular-nums text-[var(--accent-primary)]">
              {session.totalIndependentReps}
            </p>
          </div>
          <div className="rounded-xl bg-[var(--bg-card)] p-2.5 border border-[var(--border-subtle)]">
            <p className="text-[10px] uppercase text-[var(--text-secondary)]">Assisted Reps</p>
            <p className="font-display text-2xl font-bold tabular-nums text-[#A16207]">
              {session.totalAssistedReps}
            </p>
          </div>
          <div className="rounded-xl bg-[var(--bg-card)] p-2.5 border border-[var(--border-subtle)]">
            <p className="text-[10px] uppercase text-[var(--text-secondary)]">Total Reps</p>
            <p className="font-display text-2xl font-bold tabular-nums">
              {session.totalIndependentReps + session.totalAssistedReps}
            </p>
          </div>
          <div className="rounded-xl bg-[var(--bg-card)] p-2.5 border border-[var(--border-subtle)]">
            <p className="text-[10px] uppercase text-[var(--text-secondary)]">Indep Volume</p>
            <p className="font-display text-2xl font-bold tabular-nums text-[var(--accent-primary)]">
              {formatNumber(session.independentVolumeKg)} kg
            </p>
          </div>
          <div className="rounded-xl bg-[var(--bg-card)] p-2.5 border border-[var(--border-subtle)]">
            <p className="text-[10px] uppercase text-[var(--text-secondary)]">Asst Nominal*</p>
            <p className="font-display text-2xl font-bold tabular-nums text-[var(--accent-secondary)]">
              {formatNumber(session.assistedNominalVolumeKg)} kg
            </p>
          </div>
        </div>
        <p className="text-[11px] text-[var(--text-secondary)] flex items-start gap-1.5 pt-1">
          <Info className="h-3.5 w-3.5 text-[var(--accent-secondary)] shrink-0 mt-0.5" />
          <span>
            *Total nominal load-volume: <strong>{formatNumber(session.totalNominalVolumeKg)} kg</strong>. Assisted-rep nominal load-volume is <strong>not equivalent</strong> to independent mechanical work, and assisted repetitions <strong>never count</strong> as independent strength PRs.
          </span>
        </p>
      </Card>

      {/* Exercise Cards */}
      <div className="space-y-4">
        {session.exercises.map((se, exIdx) => {
          const ex = exerciseMap.get(se.exerciseId);
          if (!ex) return null;
          const last = getLastExercisePerformance(state.sessions, ex.id);
          const pr = prsMap.get(ex.id);
          const rec = computeOverloadRecommendation(ex, se.targetRepMin, se.targetRepMax, state.sessions);
          const techOpen = !!expandedTech[se.id];

          return (
            <Card key={se.id} className={se.isSkipped ? 'opacity-55 border-dashed' : ''}>
              {/* Exercise Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-xl font-bold text-[var(--accent-primary)]">
                      #{exIdx + 1}
                    </span>
                    <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide text-[var(--text-primary)]">
                      {ex.name}
                    </h2>
                    {se.isSkipped && <Badge variant="warning">Skipped</Badge>}
                    {ex.isUnilateral && <Badge variant="cyan">Unilateral</Badge>}
                    {ex.isAssistedMachine && <Badge variant="warning">Assisted Machine</Badge>}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">
                    Target: <strong>{se.targetSets} × {se.targetRepMin}–{se.targetRepMax}</strong> · Rest {se.restSeconds}s · {ex.equipment}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[var(--text-secondary)] mt-1.5">
                    <span>
                      Prev:{' '}
                      {last && last.sets.length > 0
                        ? last.sets.map((ls) => `${ls.weightKg}×${ls.independentReps}${ls.assistedReps ? `(+${ls.assistedReps}a)` : ''}`).join(', ')
                        : 'First time'}
                    </span>
                    {pr && (
                      <span className="inline-flex items-center gap-1 text-[var(--accent-primary)]">
                        <Trophy className="h-3 w-3" /> Best indep: {pr.bestWeightKg} kg × {pr.bestWeightReps} (e1RM {pr.bestEstimated1RMKg})
                      </span>
                    )}
                    {rec.recommendedWeightKg > 0 && (
                      <span className="text-[var(--accent-secondary)]">
                        Rec: {rec.recommendedWeightKg} kg ({rec.recommendedRepTarget})
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setExpandedTech((p) => ({ ...p, [se.id]: !p[se.id] }))}
                  >
                    <BookOpen className="h-3.5 w-3.5" /> Form
                    {techOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setReplaceTargetSeId(replaceTargetSeId === se.id ? null : se.id)}
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Swap
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      updateActiveSession((s) => ({
                        ...s,
                        exercises: s.exercises.map((item) =>
                          item.id === se.id ? { ...item, isSkipped: !item.isSkipped } : item
                        ),
                      }))
                    }
                  >
                    <SkipForward className="h-3.5 w-3.5" /> {se.isSkipped ? 'Restore' : 'Skip'}
                  </Button>
                </div>
              </div>

              {/* Inline Replace Exercise Picker */}
              {replaceTargetSeId === se.id && (
                <div className="mt-3 p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-strong)] flex flex-col sm:flex-row gap-2">
                  <Select
                    defaultValue={ex.id}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      updateActiveSession((s) => ({
                        ...s,
                        exercises: s.exercises.map((item) =>
                          item.id === se.id
                            ? { ...item, exerciseId: nextId, replacedFromExerciseId: ex.id }
                            : item
                        ),
                      }));
                      setReplaceTargetSeId(null);
                      pushToast('Exercise replaced', 'info');
                    }}
                    className="flex-1"
                  >
                    {allExercises.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.name} ({opt.primaryMuscles[0]})
                      </option>
                    ))}
                  </Select>
                  <Button variant="ghost" size="sm" onClick={() => setReplaceTargetSeId(null)}>
                    Cancel
                  </Button>
                </div>
              )}

              {/* Technique Drawer */}
              {techOpen && (
                <div className="mt-3 rounded-xl bg-[var(--bg-secondary)] p-3.5 border border-[var(--border-subtle)] text-xs space-y-2">
                  <p>
                    <strong className="text-[var(--accent-primary)]">Setup:</strong> {ex.setupInstructions}
                  </p>
                  <ol className="list-decimal list-inside space-y-1 text-[var(--text-secondary)]">
                    {ex.executionSteps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                  <p className="text-[var(--accent-secondary)]">
                    <strong>Hindi/Hinglish cue:</strong> {ex.hinglishSummary}
                  </p>
                  <p className="text-[#A16207]">
                    <strong>Safety:</strong> {ex.safetyConsiderations.join(' ')}
                  </p>
                </div>
              )}

              {/* Sets Logging Table */}
              {!se.isSkipped && (
                <div className="mt-3 space-y-2.5">
                  {se.sets.map((st, sIdx) => {
                    const prevSet = sIdx > 0 ? se.sets[sIdx - 1] : null;
                    const metrics = computeSetMetrics(st, state.profile.currentWeightKg);
                    const detailOpen = !!expandedSetDetails[st.id];

                    return (
                      <div
                        key={st.id}
                        className={`rounded-xl border p-3 transition ${
                          st.completed
                            ? 'bg-[#2F6F4E]/8 border-[#2F6F4E]/35'
                            : 'bg-[var(--bg-secondary)] border-[var(--border-subtle)]'
                        }`}
                      >
                        {/* Primary Fast-Log Row */}
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-end">
                          {/* Set # & Type */}
                          <div className="md:col-span-2 flex md:flex-col items-center md:items-start justify-between gap-1.5">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                              Set {st.setNumber}
                            </span>
                            <Select
                              aria-label="Set type"
                              value={st.setType}
                              onChange={(e) =>
                                mutateSet(se.id, st.id, (cur) => ({
                                  ...cur,
                                  setType: e.target.value as SetType,
                                }))
                              }
                              className="h-8 text-xs px-2 w-auto md:w-full"
                            >
                              {SET_TYPES.map((t) => (
                                <option key={t.value} value={t.value}>
                                  {t.label}
                                </option>
                              ))}
                            </Select>
                          </div>

                          {/* Weight kg + Quick Increments */}
                          <div className="md:col-span-3 space-y-1">
                            <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                              <span>
                                {ex.isAssistedMachine ? 'Assist kg' : 'Weight kg'}
                              </span>
                              {prevSet && prevSet.weightKg > 0 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    mutateSet(se.id, st.id, (cur) => ({
                                      ...cur,
                                      weightKg: prevSet.weightKg,
                                    }))
                                  }
                                  className="inline-flex items-center gap-0.5 text-[var(--accent-secondary)] hover:underline cursor-pointer"
                                >
                                  <Copy className="h-2.5 w-2.5" /> {prevSet.weightKg}
                                </button>
                              )}
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  mutateSet(se.id, st.id, (cur) => ({
                                    ...cur,
                                    weightKg: Math.max(0, Math.round((cur.weightKg - 2.5) * 4) / 4),
                                  }))
                                }
                                className="h-10 px-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-strong)] text-xs font-bold hover:border-[var(--accent-primary)] cursor-pointer"
                                aria-label="Decrease weight by 2.5 kg"
                              >
                                -2.5
                              </button>
                              <Input
                                type="number"
                                step="0.5"
                                min="0"
                                aria-label="Weight in kilograms"
                                value={st.weightKg}
                                onChange={(e) =>
                                  mutateSet(se.id, st.id, (cur) => ({
                                    ...cur,
                                    weightKg: Math.max(0, Number(e.target.value) || 0),
                                  }))
                                }
                                className="text-center font-mono font-bold tabular-nums px-1.5"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  mutateSet(se.id, st.id, (cur) => ({
                                    ...cur,
                                    weightKg: Math.round((cur.weightKg + 2.5) * 4) / 4,
                                  }))
                                }
                                className="h-10 px-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-strong)] text-xs font-bold hover:border-[var(--accent-primary)] cursor-pointer"
                                aria-label="Increase weight by 2.5 kg"
                              >
                                +2.5
                              </button>
                            </div>
                          </div>

                          {/* Independent Reps */}
                          <div className="md:col-span-2 space-y-1">
                            <span className="block text-[10px] uppercase tracking-wider text-[var(--accent-primary)] font-semibold">
                              Indep Reps
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  mutateSet(se.id, st.id, (cur) => ({
                                    ...cur,
                                    independentReps: Math.max(0, cur.independentReps - 1),
                                  }))
                                }
                                className="h-10 w-8 rounded-lg bg-[var(--bg-card)] border border-[var(--border-strong)] text-sm font-bold cursor-pointer"
                              >
                                −
                              </button>
                              <Input
                                type="number"
                                min="0"
                                aria-label="Independent repetitions"
                                value={st.independentReps}
                                onChange={(e) =>
                                  mutateSet(se.id, st.id, (cur) => ({
                                    ...cur,
                                    independentReps: Math.max(0, Number(e.target.value) || 0),
                                  }))
                                }
                                className="text-center font-mono font-bold tabular-nums px-1"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  mutateSet(se.id, st.id, (cur) => ({
                                    ...cur,
                                    independentReps: cur.independentReps + 1,
                                  }))
                                }
                                className="h-10 w-8 rounded-lg bg-[var(--bg-card)] border border-[var(--border-strong)] text-sm font-bold cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          </div>

                          {/* Assisted Reps */}
                          <div className="md:col-span-2 space-y-1">
                            <span className="block text-[10px] uppercase tracking-wider text-[#A16207] font-semibold">
                              Assisted Reps
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  mutateSet(se.id, st.id, (cur) => ({
                                    ...cur,
                                    assistedReps: Math.max(0, cur.assistedReps - 1),
                                  }))
                                }
                                className="h-10 w-8 rounded-lg bg-[var(--bg-card)] border border-[var(--border-strong)] text-sm font-bold cursor-pointer"
                              >
                                −
                              </button>
                              <Input
                                type="number"
                                min="0"
                                aria-label="Assisted repetitions"
                                value={st.assistedReps}
                                onChange={(e) =>
                                  mutateSet(se.id, st.id, (cur) => ({
                                    ...cur,
                                    assistedReps: Math.max(0, Number(e.target.value) || 0),
                                  }))
                                }
                                className="text-center font-mono font-bold tabular-nums px-1"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  mutateSet(se.id, st.id, (cur) => ({
                                    ...cur,
                                    assistedReps: cur.assistedReps + 1,
                                  }))
                                }
                                className="h-10 w-8 rounded-lg bg-[var(--bg-card)] border border-[var(--border-strong)] text-sm font-bold cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="md:col-span-3 flex items-center justify-end gap-1.5">
                            <Button
                              variant={st.completed ? 'secondary' : 'primary'}
                              size="md"
                              className="flex-1 md:flex-none min-w-[96px]"
                              onClick={() => handleCompleteSet(se.id, st, se.restSeconds)}
                            >
                              <Check className="h-4 w-4" />
                              {st.completed ? 'Done' : 'Log'}
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-10 w-10"
                              aria-label="More set details"
                              onClick={() =>
                                setExpandedSetDetails((p) => ({ ...p, [st.id]: !p[st.id] }))
                              }
                            >
                              <SlidersHorizontal className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-10 w-10 text-[#8F1D2C]"
                              aria-label="Delete set"
                              onClick={() => setDeleteSetTarget({ seId: se.id, setId: st.id })}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        {/* Compact metrics caption */}
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-secondary)]">
                          <span>
                            Indep vol: <strong className="text-[var(--text-primary)]">{formatNumber(metrics.independentVolumeKg)} kg</strong>
                            {metrics.assistedReps > 0 && (
                              <span className="ml-2 text-[#A16207]">
                                · Asst nominal: {formatNumber(metrics.assistedNominalVolumeKg)} kg (not PR)
                              </span>
                            )}
                          </span>
                          {st.rir !== undefined && <span>RIR {st.rir}</span>}
                          {st.rpe !== undefined && <span>RPE {st.rpe}</span>}
                          {st.side !== 'both' && <Badge variant="cyan">{st.side}</Badge>}
                          {st.painDiscomfort && <Badge variant="error">Pain noted</Badge>}
                        </div>

                        {/* Advanced Set Metadata (Collapsed by default for minimal gym typing) */}
                        {detailOpen && (
                          <div className="mt-3 pt-3 border-t border-[var(--border-subtle)] grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                            <div>
                              <label className="text-[10px] uppercase text-[var(--text-secondary)]">Load Type</label>
                              <Select
                                value={st.weightMeasurementType}
                                onChange={(e) =>
                                  mutateSet(se.id, st.id, (cur) => ({
                                    ...cur,
                                    weightMeasurementType: e.target.value as WeightMeasurementType,
                                  }))
                                }
                                className="h-8 text-xs mt-1"
                              >
                                {MEASUREMENT_TYPES.map((mt) => (
                                  <option key={mt.value} value={mt.value}>
                                    {mt.label}
                                  </option>
                                ))}
                              </Select>
                            </div>
                            <div>
                              <label className="text-[10px] uppercase text-[var(--text-secondary)]">Side (Unilateral)</label>
                              <Select
                                value={st.side}
                                onChange={(e) =>
                                  mutateSet(se.id, st.id, (cur) => ({
                                    ...cur,
                                    side: e.target.value as SideType,
                                  }))
                                }
                                className="h-8 text-xs mt-1"
                              >
                                <option value="both">Both</option>
                                <option value="left">Left</option>
                                <option value="right">Right</option>
                              </Select>
                            </div>
                            <div>
                              <label className="text-[10px] uppercase text-[var(--text-secondary)]">Failed Reps</label>
                              <Input
                                type="number"
                                min="0"
                                value={st.failedReps}
                                onChange={(e) =>
                                  mutateSet(se.id, st.id, (cur) => ({
                                    ...cur,
                                    failedReps: Math.max(0, Number(e.target.value) || 0),
                                  }))
                                }
                                className="h-8 text-xs mt-1"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] uppercase text-[var(--text-secondary)]">RIR (0–10)</label>
                              <Input
                                type="number"
                                min="0"
                                max="10"
                                step="0.5"
                                value={st.rir ?? ''}
                                onChange={(e) =>
                                  mutateSet(se.id, st.id, (cur) => ({
                                    ...cur,
                                    rir: e.target.value === '' ? undefined : Number(e.target.value),
                                  }))
                                }
                                className="h-8 text-xs mt-1"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] uppercase text-[var(--text-secondary)]">RPE (1–10)</label>
                              <Input
                                type="number"
                                min="1"
                                max="10"
                                step="0.5"
                                value={st.rpe ?? ''}
                                onChange={(e) =>
                                  mutateSet(se.id, st.id, (cur) => ({
                                    ...cur,
                                    rpe: e.target.value === '' ? undefined : Number(e.target.value),
                                  }))
                                }
                                className="h-8 text-xs mt-1"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] uppercase text-[var(--text-secondary)]">Assist Weight (kg)</label>
                              <Input
                                type="number"
                                min="0"
                                step="1"
                                placeholder="Machine help"
                                value={st.assistanceWeightKg ?? ''}
                                onChange={(e) =>
                                  mutateSet(se.id, st.id, (cur) => ({
                                    ...cur,
                                    assistanceWeightKg: e.target.value === '' ? undefined : Number(e.target.value),
                                  }))
                                }
                                className="h-8 text-xs mt-1"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] uppercase text-[var(--text-secondary)]">Assistance Level</label>
                              <Select
                                value={st.assistanceLevel}
                                onChange={(e) =>
                                  mutateSet(se.id, st.id, (cur) => ({
                                    ...cur,
                                    assistanceLevel: e.target.value as AssistanceLevel,
                                  }))
                                }
                                className="h-8 text-xs mt-1"
                              >
                                <option value="none">None</option>
                                <option value="light">Light</option>
                                <option value="moderate">Moderate</option>
                                <option value="heavy">Heavy</option>
                              </Select>
                            </div>
                            <div>
                              <label className="text-[10px] uppercase text-[var(--text-secondary)]">Form Quality (1–5)</label>
                              <Input
                                type="number"
                                min="1"
                                max="5"
                                value={st.formQuality ?? ''}
                                onChange={(e) =>
                                  mutateSet(se.id, st.id, (cur) => ({
                                    ...cur,
                                    formQuality: e.target.value === '' ? undefined : Number(e.target.value),
                                  }))
                                }
                                className="h-8 text-xs mt-1"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] uppercase text-[var(--text-secondary)]">Machine / Rack ID</label>
                              <Input
                                placeholder="e.g. Cable #2"
                                value={st.machineIdentifier ?? ''}
                                onChange={(e) =>
                                  mutateSet(se.id, st.id, (cur) => ({
                                    ...cur,
                                    machineIdentifier: e.target.value,
                                  }))
                                }
                                className="h-8 text-xs mt-1"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] uppercase text-[var(--text-secondary)]">Pain / Discomfort</label>
                              <Input
                                placeholder="None"
                                value={st.painDiscomfort ?? ''}
                                onChange={(e) =>
                                  mutateSet(se.id, st.id, (cur) => ({
                                    ...cur,
                                    painDiscomfort: e.target.value,
                                  }))
                                }
                                className="h-8 text-xs mt-1"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] uppercase text-[var(--text-secondary)]">Spotter Notes</label>
                              <Input
                                placeholder="e.g. Touch assist"
                                value={st.spotterNotes ?? ''}
                                onChange={(e) =>
                                  mutateSet(se.id, st.id, (cur) => ({
                                    ...cur,
                                    spotterNotes: e.target.value,
                                  }))
                                }
                                className="h-8 text-xs mt-1"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] uppercase text-[var(--text-secondary)]">Set Notes</label>
                              <Input
                                placeholder="Cue / feel"
                                value={st.notes ?? ''}
                                onChange={(e) =>
                                  mutateSet(se.id, st.id, (cur) => ({
                                    ...cur,
                                    notes: e.target.value,
                                  }))
                                }
                                className="h-8 text-xs mt-1"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  <Button variant="outline" size="sm" onClick={() => handleAddSet(se.id)} className="w-full sm:w-auto">
                    <Plus className="h-3.5 w-3.5" /> Add Extra Set
                  </Button>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* Add Exercise to Live Session */}
      <Card className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
        <Select value={addExerciseId} onChange={(e) => setAddExerciseId(e.target.value)} className="flex-1">
          {allExercises.map((ex) => (
            <option key={ex.id} value={ex.id}>
              {ex.name} ({ex.primaryMuscles[0]})
            </option>
          ))}
        </Select>
        <Button
          variant="secondary"
          onClick={() => {
            const ex = exerciseMap.get(addExerciseId);
            if (!ex) return;
            const seId = generateId();
            updateActiveSession((s) => ({
              ...s,
              exercises: [
                ...s.exercises,
                {
                  id: seId,
                  exerciseId: ex.id,
                  sortOrder: s.exercises.length + 1,
                  targetSets: ex.recommendedSets,
                  targetRepMin: 8,
                  targetRepMax: 12,
                  restSeconds: ex.restSeconds,
                  isSkipped: false,
                  sets: [
                    {
                      id: generateId(),
                      sessionExerciseId: seId,
                      setNumber: 1,
                      setType: 'working',
                      weightKg: 0,
                      weightMeasurementType: 'total',
                      side: 'both',
                      independentReps: 10,
                      assistedReps: 0,
                      failedReps: 0,
                      assistanceLevel: 'none',
                      completed: false,
                    },
                  ],
                },
              ],
            }));
            pushToast('Exercise added to session', 'success', ex.name);
          }}
        >
          <Plus className="h-4 w-4" /> Add Exercise
        </Button>
      </Card>

      {/* Finish Session Modal */}
      {finishModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1115]/50 backdrop-blur-xs p-4">
          <Card className="max-w-md w-full space-y-4">
            <h2 className="font-display text-2xl font-extrabold uppercase">Finish Workout?</h2>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-[var(--bg-secondary)] p-2.5">
                <p className="text-[var(--text-secondary)]">Duration</p>
                <p className="font-mono font-bold text-base">{formatDuration(elapsedSec)}</p>
              </div>
              <div className="rounded-xl bg-[var(--bg-secondary)] p-2.5">
                <p className="text-[var(--text-secondary)]">Working Sets</p>
                <p className="font-mono font-bold text-base">{session.totalWorkingSets}</p>
              </div>
              <div className="rounded-xl bg-[var(--bg-secondary)] p-2.5">
                <p className="text-[var(--text-secondary)]">Independent Reps</p>
                <p className="font-mono font-bold text-base text-[var(--accent-primary)]">{session.totalIndependentReps}</p>
              </div>
              <div className="rounded-xl bg-[var(--bg-secondary)] p-2.5">
                <p className="text-[var(--text-secondary)]">Assisted Reps</p>
                <p className="font-mono font-bold text-base text-[#A16207]">{session.totalAssistedReps}</p>
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">Session Energy (1–5)</label>
              <div className="flex gap-2 mt-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setEnergyLevel(n)}
                    className={`flex-1 h-9 rounded-lg border text-sm font-bold cursor-pointer ${
                      energyLevel === n
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] border-[var(--accent-primary)]'
                        : 'bg-[var(--bg-secondary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">Session Notes</label>
              <Textarea
                rows={3}
                placeholder="Pump, strength feel, elbow/shoulder status..."
                value={sessionNotes}
                onChange={(e) => setSessionNotes(e.target.value)}
                className="mt-1"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setFinishModalOpen(false)}>
                Keep Training
              </Button>
              <Button onClick={handleFinishConfirmed}>Save Workout</Button>
            </div>
          </Card>
        </div>
      )}

      {/* Confirm Cancel Session */}
      <ConfirmDialog
        open={cancelConfirmOpen}
        title="Cancel Active Workout?"
        description="This will discard all uncompleted and logged sets from this live session. You cannot undo this action."
        confirmLabel="Discard Workout"
        cancelLabel="Keep Session"
        onConfirm={() => {
          cancelActiveSession();
          setCancelConfirmOpen(false);
          pushToast('Session discarded', 'warning');
        }}
        onCancel={() => setCancelConfirmOpen(false)}
      />

      {/* Confirm Delete Set */}
      <ConfirmDialog
        open={Boolean(deleteSetTarget)}
        title="Delete This Set?"
        description="This set will be permanently removed from your current workout session."
        confirmLabel="Delete Set"
        cancelLabel="Keep Set"
        onConfirm={handleDeleteSetConfirmed}
        onCancel={() => setDeleteSetTarget(null)}
      />
    </div>
  );
}
