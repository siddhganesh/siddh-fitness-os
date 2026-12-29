'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, CheckCircle2, Clock, Dumbbell, Play, Sparkles } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { Badge, Button, Card, PageHeader } from '@/components/ui/primitives';
import { computeOverloadRecommendation, getLastExercisePerformance } from '@/lib/calculations';

export default function TodaysWorkoutPage() {
  const router = useRouter();
  const { state, dayName, exerciseMap, startWorkoutSession, pushToast } = useApp();
  const planDay = useMemo(
    () => state.plans.find((p) => p.dayOfWeek === dayName) || state.plans[0],
    [state.plans, dayName]
  );

  const exercises = planDay.exercises.filter((e) => e.isEnabled).sort((a, b) => a.sortOrder - b.sortOrder);
  const optionalCore = planDay.exercises.filter((e) => !e.isEnabled && e.isOptionalCore);

  const handleStart = () => {
    if (state.activeSession) {
      router.push('/workout');
      return;
    }
    startWorkoutSession(planDay);
    pushToast('Session launched', 'success', `${planDay.title} is now live.`);
    router.push('/workout');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`${planDay.dayOfWeek} · Scheduled Session`}
        title={planDay.title}
        subtitle={planDay.focus}
        actions={
          <>
            <Link href="/plan">
              <Button variant="secondary">Edit Split</Button>
            </Link>
            {!planDay.isRestDay && (
              <Button size="lg" onClick={handleStart}>
                <Play className="h-4 w-4 fill-current" />
                {state.activeSession ? 'Resume Live Tracker' : 'Start Session'}
              </Button>
            )}
          </>
        }
      />

      {planDay.isRestDay ? (
        <Card className="p-6 sm:p-8 space-y-4">
          <Badge variant="cyan">Recovery Day</Badge>
          <h2 className="font-display text-3xl font-bold uppercase">Restore & Review</h2>
          <p className="text-sm text-[var(--text-secondary)] max-w-2xl">
            {planDay.notes}
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
            {[
              { title: 'Light Walking & Mobility', desc: '20–30 minutes relaxed pace to promote blood flow.', href: '/recovery' },
              { title: 'Weekly Weight Analysis', desc: 'Check 7-day average vs lean bulk target.', href: '/measurements' },
              { title: 'Nutrition & Prep Review', desc: 'Verify protein & budget consistency for next week.', href: '/meals' },
              { title: 'Sleep Shift Check', desc: 'Aim 15 min earlier than last week toward 11:30 PM.', href: '/sleep' },
              { title: 'Weekly Progress Report', desc: 'Review volume, PRs, and consistency.', href: '/reports' },
              { title: 'Plan Next Week', desc: 'Adjust exercises or optional core.', href: '/plan' },
            ].map((item) => (
              <Link key={item.title} href={item.href}>
                <div className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] p-4 hover:border-[var(--accent-primary)]/40 transition h-full">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-sm text-[var(--text-primary)]">{item.title}</h3>
                    <CheckCircle2 className="h-4 w-4 text-[var(--accent-secondary)]" />
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">{item.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {planDay.notes && (
            <Card className="bg-[var(--bg-secondary)] border-[var(--accent-secondary)]/25 text-xs text-[var(--text-secondary)] flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 text-[var(--accent-secondary)] shrink-0" />
              <span>{planDay.notes}</span>
            </Card>
          )}

          <div className="space-y-3">
            {exercises.map((pe, idx) => {
              const ex = exerciseMap.get(pe.exerciseId);
              if (!ex) return null;
              const last = getLastExercisePerformance(state.sessions, ex.id);
              const rec = computeOverloadRecommendation(ex, pe.targetRepMin, pe.targetRepMax, state.sessions);

              return (
                <Card key={pe.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary)]/12 text-[var(--accent-primary)] font-display font-bold text-lg">
                      {idx + 1}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/exercises?focus=${ex.id}`}
                          className="font-display text-xl font-bold uppercase tracking-wide text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition"
                        >
                          {ex.name}
                        </Link>
                        <Badge variant="neutral">{ex.equipment}</Badge>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                        {pe.targetSets} working sets × {pe.targetRepMin}–{pe.targetRepMax} reps · Rest {pe.restSeconds}s
                        {pe.warmupSets > 0 ? ` · ${pe.warmupSets} warm-up` : ''}
                      </p>
                      {state.profile.language === 'hinglish' && (
                        <p className="text-xs text-[var(--accent-secondary)] mt-1">{ex.hinglishSummary}</p>
                      )}
                      {pe.notes && <p className="text-xs text-[var(--text-secondary)] italic mt-1">{pe.notes}</p>}
                    </div>
                  </div>
                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0 border-t sm:border-t-0 pt-2.5 sm:pt-0 border-[var(--border-subtle)]">
                    <div className="text-xs text-[var(--text-secondary)] flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {last && last.sets.length > 0
                        ? `Last: ${Math.max(...last.sets.map((s) => s.weightKg))} kg`
                        : 'No baseline'}
                    </div>
                    <Badge
                      variant={
                        rec.action === 'increase_weight'
                          ? 'lime'
                          : rec.action === 'consolidate'
                          ? 'warning'
                          : 'cyan'
                      }
                    >
                      {rec.action === 'increase_weight'
                        ? `Next: ${rec.recommendedWeightKg} kg`
                        : rec.action === 'start_logging'
                        ? 'Set Baseline'
                        : rec.action === 'consolidate'
                        ? `Hold ${rec.lastWeightKg} kg`
                        : `Build Reps @ ${rec.lastWeightKg} kg`}
                    </Badge>
                  </div>
                </Card>
              );
            })}
          </div>

          {optionalCore.length > 0 && (
            <Card className="border-dashed border-[var(--border-strong)]">
              <div className="flex items-center justify-between gap-2 mb-2">
                <h3 className="font-display text-lg font-bold uppercase text-[var(--text-secondary)]">
                  Optional Core Training (Currently Off)
                </h3>
                <Link href="/plan" className="text-xs font-semibold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1">
                  Enable in Weekly Plan <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
              <div className="flex flex-wrap gap-2">
                {optionalCore.map((c) => {
                  const ex = exerciseMap.get(c.exerciseId);
                  return (
                    <Badge key={c.id} variant="neutral">
                      <Dumbbell className="h-3 w-3" /> {ex?.name || c.exerciseId} ({c.targetSets} × {c.targetRepMin}–{c.targetRepMax})
                    </Badge>
                  );
                })}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
