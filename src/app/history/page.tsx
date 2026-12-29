'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Calendar, Clock, History, Trash2, Play } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { Badge, Button, Card, EmptyState, PageHeader } from '@/components/ui/primitives';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { formatDuration, formatNumber } from '@/lib/utils';

export default function WorkoutHistoryPage() {
  const { state, exerciseMap, deleteWorkoutSession, pushToast } = useApp();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const completed = state.sessions.filter((s) => s.status === 'completed');

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Completed Training Log"
        title="Workout History"
        subtitle="Review every logged session with independent vs assisted repetitions and nominal load-volume separated cleanly."
        actions={
          <Link href="/workout">
            <Button>
              <Play className="h-4 w-4 fill-current" /> New Workout
            </Button>
          </Link>
        }
      />

      {completed.length === 0 ? (
        <EmptyState
          icon={<History className="h-6 w-6" />}
          title="No Completed Workouts Yet"
          description="Finish your first workout in Live Tracker to build your permanent training log, volume trends, and progressive overload history."
          action={
            <Link href="/workout">
              <Button>Start First Session</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {completed.map((session) => (
            <Card key={session.id} className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-2xl font-extrabold uppercase">{session.title}</h2>
                    <Badge variant="lime">{session.dayOfWeek}</Badge>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] flex flex-wrap items-center gap-3 mt-1">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" /> {new Date(session.startedAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {formatDuration(session.durationSeconds || 0)}
                    </span>
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-[#8F1D2C]"
                  aria-label="Delete session"
                  onClick={() => setDeleteId(session.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                <div className="rounded-xl bg-[var(--bg-secondary)] p-2.5">
                  <span className="text-[var(--text-secondary)] block">Working Sets</span>
                  <strong className="font-mono text-base">{session.totalWorkingSets}</strong>
                </div>
                <div className="rounded-xl bg-[var(--bg-secondary)] p-2.5">
                  <span className="text-[var(--text-secondary)] block">Indep Reps</span>
                  <strong className="font-mono text-base text-[var(--accent-primary)]">{session.totalIndependentReps}</strong>
                </div>
                <div className="rounded-xl bg-[var(--bg-secondary)] p-2.5">
                  <span className="text-[var(--text-secondary)] block">Assisted Reps</span>
                  <strong className="font-mono text-base text-[#A16207]">{session.totalAssistedReps}</strong>
                </div>
                <div className="rounded-xl bg-[var(--bg-secondary)] p-2.5">
                  <span className="text-[var(--text-secondary)] block">Indep Volume</span>
                  <strong className="font-mono text-base">{formatNumber(session.independentVolumeKg)} kg</strong>
                </div>
                <div className="rounded-xl bg-[var(--bg-secondary)] p-2.5">
                  <span className="text-[var(--text-secondary)] block">Asst Nominal</span>
                  <strong className="font-mono text-base text-[var(--accent-secondary)]">{formatNumber(session.assistedNominalVolumeKg)} kg</strong>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {session.exercises.map((ex) => {
                  const def = exerciseMap.get(ex.exerciseId);
                  const doneSets = ex.sets.filter((s) => s.completed && s.setType !== 'warmup');
                  if (doneSets.length === 0) return null;
                  return (
                    <span
                      key={ex.id}
                      className="rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] px-2.5 py-1 text-xs"
                    >
                      <strong>{def?.name || ex.exerciseId}:</strong> {doneSets.length} sets (top {Math.max(...doneSets.map((s) => s.weightKg))} kg)
                    </span>
                  );
                })}
              </div>

              {session.sessionNotes && (
                <p className="text-xs italic text-[var(--text-secondary)] pt-1 border-t border-[var(--border-subtle)]">
                  “{session.sessionNotes}”
                </p>
              )}
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Workout Session?"
        description="This will remove the completed session and recalculate all PRs and analytics."
        confirmLabel="Delete Session"
        onConfirm={() => {
          if (deleteId) deleteWorkoutSession(deleteId);
          setDeleteId(null);
          pushToast('Workout removed', 'info');
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
