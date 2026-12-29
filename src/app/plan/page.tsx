'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Play,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { Badge, Button, Card, Input, PageHeader, Select } from '@/components/ui/primitives';
import { generateId } from '@/lib/utils';

export default function WeeklyPlanPage() {
  const router = useRouter();
  const { state, allExercises, exerciseMap, updatePlanDay, startWorkoutSession, pushToast } = useApp();
  const [selectedDayId, setSelectedDayId] = useState(state.plans[0]?.id || 'plan-mon');
  const [addExId, setAddExId] = useState(allExercises[0]?.id || '');

  const activeDay = useMemo(
    () => state.plans.find((p) => p.id === selectedDayId) || state.plans[0],
    [state.plans, selectedDayId]
  );

  // Overlapping muscle fatigue monitor (Front Delts & Triceps across pressing days)
  const fatigueWarnings = useMemo(() => {
    const warnings: string[] = [];
    const dayLoads = state.plans.map((d) => {
      let frontDelts = 0;
      let triceps = 0;
      for (const pe of d.exercises) {
        if (!pe.isEnabled) continue;
        const ex = exerciseMap.get(pe.exerciseId);
        if (!ex) continue;
        if (ex.primaryMuscles.includes('Front Delts')) frontDelts += pe.targetSets;
        if (ex.secondaryMuscles.includes('Front Delts')) frontDelts += pe.targetSets * 0.5;
        if (ex.primaryMuscles.includes('Triceps')) triceps += pe.targetSets;
        if (ex.secondaryMuscles.includes('Triceps')) triceps += pe.targetSets * 0.5;
      }
      return { day: d.dayOfWeek, frontDelts, triceps };
    });

    const totalFrontDelts = dayLoads.reduce((s, d) => s + d.frontDelts, 0);
    const totalTriceps = dayLoads.reduce((s, d) => s + d.triceps, 0);
    if (totalFrontDelts >= 12) {
      warnings.push(
        `Front Delts receive ~${Math.round(totalFrontDelts)} effective sets/week across Mon/Wed/Sat pressing. Keep 1–2 RIR on shoulder & incline presses.`
      );
    }
    if (totalTriceps >= 16) {
      warnings.push(
        `Triceps receive ~${Math.round(totalTriceps)} effective sets/week across direct work + pressing. Monitor elbow comfort closely.`
      );
    }
    return warnings;
  }, [state.plans, exerciseMap]);

  const moveExercise = (index: number, direction: -1 | 1) => {
    updatePlanDay(activeDay.id, (day) => {
      const sorted = [...day.exercises].sort((a, b) => a.sortOrder - b.sortOrder);
      const target = index + direction;
      if (target < 0 || target >= sorted.length) return day;
      [sorted[index], sorted[target]] = [sorted[target], sorted[index]];
      return { ...day, exercises: sorted.map((e, i) => ({ ...e, sortOrder: i + 1 })) };
    });
  };

  const handleAddExercise = () => {
    if (!addExId) return;
    const ex = exerciseMap.get(addExId);
    if (!ex) return;
    updatePlanDay(activeDay.id, (day) => ({
      ...day,
      isRestDay: false,
      exercises: [
        ...day.exercises,
        {
          id: generateId(),
          exerciseId: ex.id,
          sortOrder: day.exercises.length + 1,
          targetSets: ex.recommendedSets,
          targetRepMin: 8,
          targetRepMax: 12,
          warmupSets: ex.mechanics === 'Compound' ? 1 : 0,
          restSeconds: ex.restSeconds,
          isEnabled: true,
        },
      ],
    }));
    pushToast('Exercise added', 'success', `${ex.name} added to ${activeDay.dayOfWeek}.`);
  };

  const sortedExercises = [...activeDay.exercises].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="6-Day A/B Hypertrophy Split"
        title="Weekly Workout Plan"
        subtitle="Editable starter split designed for Siddh. Adjust sets, swap or reorder exercises, toggle optional core blocks, and monitor pressing overlap fatigue."
        actions={
          !activeDay.isRestDay && (
            <Button
              onClick={() => {
                startWorkoutSession(activeDay);
                router.push('/workout');
              }}
            >
              <Play className="h-4 w-4 fill-current" /> Start {activeDay.dayOfWeek}
            </Button>
          )
        }
      />

      {/* Fatigue Monitor */}
      {fatigueWarnings.length > 0 && (
        <Card className="border-[#A16207]/35 bg-[#A16207]/8 space-y-1.5">
          <div className="flex items-center gap-2 text-[#A16207] text-xs font-bold uppercase tracking-wider">
            <AlertTriangle className="h-4 w-4" /> Overlapping Muscle Fatigue Monitor
          </div>
          {fatigueWarnings.map((w, i) => (
            <p key={i} className="text-xs text-[var(--text-secondary)]">
              • {w}
            </p>
          ))}
        </Card>
      )}

      {/* Day Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {state.plans.map((day) => {
          const active = day.id === activeDay.id;
          return (
            <button
              key={day.id}
              type="button"
              onClick={() => setSelectedDayId(day.id)}
              className={`shrink-0 rounded-xl px-3.5 py-2.5 text-left border transition cursor-pointer ${
                active
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] border-[var(--accent-primary)] font-bold'
                  : 'bg-[var(--bg-card)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
              }`}
            >
              <p className="text-[10px] uppercase tracking-wider opacity-80">{day.dayOfWeek.slice(0, 3)}</p>
              <p className="font-display text-base uppercase leading-tight whitespace-nowrap">
                {day.isRestDay ? 'Rest' : day.title.replace('LEGS + SHOULDERS', 'Legs/Shld').replace('BACK + BICEPS', 'Back/Bi').replace('CHEST + TRICEPS', 'Chest/Tri')}
              </p>
            </button>
          );
        })}
      </div>

      {/* Selected Day Editor */}
      <Card className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <Badge variant={activeDay.isRestDay ? 'cyan' : 'lime'}>{activeDay.dayOfWeek}</Badge>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase mt-1">{activeDay.title}</h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">{activeDay.focus}</p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={activeDay.isRestDay}
              onChange={(e) =>
                updatePlanDay(activeDay.id, (d) => ({ ...d, isRestDay: e.target.checked }))
              }
              className="h-4 w-4 rounded"
            />
            Mark as Rest Day
          </label>
        </div>

        <div className="space-y-3">
          {sortedExercises.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)] py-6 text-center">
              {activeDay.isRestDay
                ? 'Scheduled rest and recovery day — walking, mobility, nutrition & weekly review.'
                : 'No exercises yet. Add one below.'}
            </p>
          ) : (
            sortedExercises.map((pe, idx) => {
              const ex = exerciseMap.get(pe.exerciseId);
              return (
                <div
                  key={pe.id}
                  className={`rounded-xl border p-3.5 transition ${
                    pe.isEnabled
                      ? 'bg-[var(--bg-secondary)] border-[var(--border-subtle)]'
                      : 'bg-[var(--bg-secondary)]/40 border-dashed border-[var(--border-strong)] opacity-75'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center gap-3 justify-between">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <span className="font-display text-lg font-bold text-[var(--accent-primary)] w-5 shrink-0">
                        {idx + 1}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <Select
                            aria-label="Swap exercise"
                            value={pe.exerciseId}
                            onChange={(e) =>
                              updatePlanDay(activeDay.id, (day) => ({
                                ...day,
                                exercises: day.exercises.map((item) =>
                                  item.id === pe.id ? { ...item, exerciseId: e.target.value } : item
                                ),
                              }))
                            }
                            className="h-8 text-xs font-semibold w-auto max-w-full min-w-[200px]"
                          >
                            {allExercises.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.name}
                              </option>
                            ))}
                          </Select>
                          {pe.isOptionalCore && <Badge variant="cyan">Optional Core</Badge>}
                          <label className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={pe.isEnabled}
                              onChange={(e) =>
                                updatePlanDay(activeDay.id, (day) => ({
                                  ...day,
                                  exercises: day.exercises.map((item) =>
                                    item.id === pe.id ? { ...item, isEnabled: e.target.checked } : item
                                  ),
                                }))
                              }
                            />
                            Active
                          </label>
                        </div>
                        {ex && (
                          <p className="text-[11px] text-[var(--text-secondary)]">
                            {ex.primaryMuscles.join(', ')} · {ex.equipment}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center gap-1 text-[11px]">
                        <span className="text-[var(--text-secondary)]">Sets</span>
                        <Input
                          type="number"
                          min={1}
                          max={10}
                          value={pe.targetSets}
                          onChange={(e) =>
                            updatePlanDay(activeDay.id, (day) => ({
                              ...day,
                              exercises: day.exercises.map((item) =>
                                item.id === pe.id
                                  ? { ...item, targetSets: Math.max(1, Number(e.target.value) || 1) }
                                  : item
                              ),
                            }))
                          }
                          className="h-8 w-14 text-center px-1 text-xs tabular-nums"
                        />
                      </div>
                      <div className="flex items-center gap-1 text-[11px]">
                        <span className="text-[var(--text-secondary)]">Reps</span>
                        <Input
                          type="number"
                          min={1}
                          max={100}
                          value={pe.targetRepMin}
                          onChange={(e) =>
                            updatePlanDay(activeDay.id, (day) => ({
                              ...day,
                              exercises: day.exercises.map((item) =>
                                item.id === pe.id
                                  ? { ...item, targetRepMin: Math.max(1, Number(e.target.value) || 1) }
                                  : item
                              ),
                            }))
                          }
                          className="h-8 w-14 text-center px-1 text-xs tabular-nums"
                        />
                        <span>–</span>
                        <Input
                          type="number"
                          min={1}
                          max={120}
                          value={pe.targetRepMax}
                          onChange={(e) =>
                            updatePlanDay(activeDay.id, (day) => ({
                              ...day,
                              exercises: day.exercises.map((item) =>
                                item.id === pe.id
                                  ? { ...item, targetRepMax: Math.max(1, Number(e.target.value) || 1) }
                                  : item
                              ),
                            }))
                          }
                          className="h-8 w-14 text-center px-1 text-xs tabular-nums"
                        />
                      </div>
                      <div className="flex items-center gap-1 text-[11px]">
                        <span className="text-[var(--text-secondary)]">Rest</span>
                        <Input
                          type="number"
                          step={15}
                          min={15}
                          max={360}
                          value={pe.restSeconds}
                          onChange={(e) =>
                            updatePlanDay(activeDay.id, (day) => ({
                              ...day,
                              exercises: day.exercises.map((item) =>
                                item.id === pe.id
                                  ? { ...item, restSeconds: Math.max(15, Number(e.target.value) || 60) }
                                  : item
                              ),
                            }))
                          }
                          className="h-8 w-16 text-center px-1 text-xs tabular-nums"
                        />
                        <span className="text-[var(--text-secondary)]">s</span>
                      </div>

                      <div className="flex items-center gap-1 ml-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => moveExercise(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Move up"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => moveExercise(idx, 1)}
                          disabled={idx === sortedExercises.length - 1}
                          aria-label="Move down"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-[#8F1D2C]"
                          onClick={() =>
                            updatePlanDay(activeDay.id, (day) => ({
                              ...day,
                              exercises: day.exercises.filter((item) => item.id !== pe.id),
                            }))
                          }
                          aria-label="Remove exercise"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Add Exercise Row */}
        <div className="flex flex-col sm:flex-row gap-2 pt-3 border-t border-[var(--border-subtle)]">
          <Select value={addExId} onChange={(e) => setAddExId(e.target.value)} className="flex-1">
            {allExercises.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.name} ({ex.primaryMuscles[0]})
              </option>
            ))}
          </Select>
          <Button onClick={handleAddExercise} variant="secondary">
            <Plus className="h-4 w-4" /> Add Exercise
          </Button>
        </div>
        <p className="text-[11px] text-[var(--text-secondary)] flex items-center gap-1.5">
          <RefreshCw className="h-3 w-3" /> All edits save automatically to IndexedDB (and sync when Supabase is connected).
        </p>
      </Card>
    </div>
  );
}
