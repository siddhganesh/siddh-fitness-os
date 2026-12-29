'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Droplets,
  Flame,
  Moon,
  Play,
  Scale,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { Badge, Button, Card } from '@/components/ui/primitives';
import { FitnessMascot } from '@/components/ui/fitness-mascot';
import { computeDayRecap, getOffsetDateISO } from '@/lib/recap';
import { formatNumber } from '@/lib/utils';

export default function DashboardPage() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const { state, hydrated, nowMs, today, dayName, startWorkoutSession, pushToast } = useApp();
  const { profile } = state;
  const [recapTab, setRecapTab] = useState<'yesterday' | 'today'>('yesterday');

  const todayPlan = useMemo(
    () => state.plans.find((p) => p.dayOfWeek === dayName) || state.plans[0],
    [state.plans, dayName]
  );

  const yesterdayMeta = useMemo(
    () => (nowMs > 0 ? getOffsetDateISO(nowMs, -1, profile.timezone) : { iso: '2026-12-28', dayName: 'Monday' as const }),
    [nowMs, profile.timezone]
  );

  const yesterdayRecap = useMemo(
    () => computeDayRecap(state, yesterdayMeta.iso, yesterdayMeta.dayName),
    [state, yesterdayMeta]
  );

  const todayRecap = useMemo(
    () => computeDayRecap(state, today, dayName),
    [state, today, dayName]
  );

  const activeRecap = recapTab === 'yesterday' ? yesterdayRecap : todayRecap;

  const todayMeals = useMemo(() => state.mealLogs.filter((m) => m.logDate === today), [state.mealLogs, today]);
  const kcal = Math.round(todayMeals.reduce((s, m) => s + m.calories, 0));
  const protein = Math.round(todayMeals.reduce((s, m) => s + m.proteinG, 0));
  const waterMl = useMemo(
    () => state.waterLogs.filter((w) => w.logDate === today).reduce((s, w) => s + w.amountMl, 0),
    [state.waterLogs, today]
  );
  const weightRemaining = Math.max(0, Math.round((profile.targetWeight1Kg - profile.currentWeightKg) * 10) / 10);
  const enabledCount = todayPlan.exercises.filter((e) => e.isEnabled).length;
  const calPct = Math.min(100, Math.round((kcal / Math.max(1, profile.dailyCalorieTarget)) * 100));

  const mascotMood = useMemo(() => {
    if (todayRecap.score >= 80) return 'cheer' as const;
    if (state.activeSession) return 'lift' as const;
    if (todayPlan.isRestDay) return 'sleepy' as const;
    if (yesterdayRecap.done.some((d) => d.id === 'workout')) return 'flex' as const;
    return 'wave' as const;
  }, [todayRecap.score, state.activeSession, todayPlan.isRestDay, yesterdayRecap.done]);

  const handleStartToday = () => {
    if (state.activeSession) {
      router.push('/workout');
      return;
    }
    if (todayPlan.isRestDay) {
      pushToast('Sunday is rest day', 'info', 'Start a light freestyle session anytime.');
      router.push('/workout');
      return;
    }
    startWorkoutSession(todayPlan);
    pushToast('Workout started!', 'success', `${todayPlan.title} is live.`);
    router.push('/workout');
  };

  if (!hydrated) {
    return (
      <div className="space-y-4">
        <div className="h-28 rounded-2xl bg-[var(--bg-card)] animate-pulse" />
        <div className="h-44 rounded-2xl bg-[var(--bg-card)] animate-pulse" />
      </div>
    );
  }

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="space-y-5"
    >
      {/* Calm Hero Header with Animated Cartoon Gym Buddy */}
      <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[var(--bg-card)] accent-ring">
        <div className="flex items-center justify-between sm:justify-start gap-4 flex-1 min-w-0">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--accent-primary)]">
              {dayName} · {profile.currentWeightKg} kg → {profile.targetWeight1Kg} kg
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase leading-tight mt-0.5">
              Hi, {profile.name}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
              {weightRemaining} kg to Phase 1 · Tap buddy for a boost!
            </p>
          </div>
          <FitnessMascot mood={mascotMood} />
        </div>

        <Button onClick={handleStartToday} size="lg" className="w-full sm:w-auto shrink-0">
          <Play className="h-4 w-4 fill-current" />
          {state.activeSession ? 'Resume Workout' : todayPlan.isRestDay ? 'Recovery Day' : 'Start Workout'}
        </Button>
      </Card>

      {/* Profile Confirm Banner (only until confirmed) */}
      {(!profile.heightConfirmed || profile.trainingExperience === 'unconfirmed') && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--accent-secondary)] px-4 py-3.5">
          <p className="text-xs sm:text-sm font-medium text-[var(--text-primary)]">
            Quick check: confirm height (<strong>{profile.heightCm} cm</strong>) &amp; training level.
          </p>
          <Link href="/profile" className="shrink-0">
            <Button variant="cyan" size="sm" className="w-full sm:w-auto">
              Confirm Profile <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      )}

      {/* Yesterday Recap & Missed Tracker (Core personal accountability feature!) */}
      <Card className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold uppercase flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[var(--accent-primary)]" />
              {recapTab === 'yesterday' ? `Yesterday (${yesterdayMeta.dayName})` : `Today (${dayName})`}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {recapTab === 'yesterday'
                ? 'Kya complete hua aur kya chhoot gaya — aaj fulfill karo.'
                : 'Aaj ka live checklist — kal yahi recap bankar dikhega.'}
            </p>
          </div>
          <div className="inline-flex rounded-xl bg-[var(--bg-secondary)] p-1 border border-[var(--border-subtle)] self-start">
            <button
              type="button"
              onClick={() => setRecapTab('yesterday')}
              className={`px-3.5 min-h-9 rounded-lg text-xs font-bold cursor-pointer transition ${
                recapTab === 'yesterday'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Yesterday
            </button>
            <button
              type="button"
              onClick={() => setRecapTab('today')}
              className={`px-3.5 min-h-9 rounded-lg text-xs font-bold cursor-pointer transition ${
                recapTab === 'today'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Today
            </button>
          </div>
        </div>

        {activeRecap.isEmpty ? (
          <div className="rounded-xl bg-[var(--bg-secondary)] border border-dashed border-[var(--border-strong)] p-5 text-center space-y-2">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              {recapTab === 'yesterday'
                ? 'Abhi kal ka koi log save nahi hai'
                : 'Aaj ka pehla log abhi add karo!'}
            </p>
            <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto">
              {recapTab === 'yesterday'
                ? 'Aaj workout, meals, paani aur sleep log karo — kal subah yahan automatically dikhega kya kiya aur kya chhoot gaya.'
                : 'Neeche quick buttons se 1 tap mein workout, meal, water ya sleep track karo.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Completed Column */}
            <div className="rounded-xl bg-[#2F6F4E]/8 border border-[#2F6F4E]/25 p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#2F6F4E] flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" /> Completed ({activeRecap.done.length})
                </span>
                <Badge variant="success">{activeRecap.score}%</Badge>
              </div>
              {activeRecap.done.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)]">Nothing checked off yet.</p>
              ) : (
                <ul className="space-y-1.5">
                  {activeRecap.done.map((d) => (
                    <li key={d.id}>
                      <Link
                        href={d.href}
                        className="block rounded-lg bg-[var(--bg-card)]/80 px-3 py-2 text-xs hover:bg-[var(--bg-card)] transition"
                      >
                        <p className="font-bold text-[var(--text-primary)]">{d.label}</p>
                        <p className="text-[var(--text-secondary)]">{d.detail}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Missed / Pending Column */}
            <div className="rounded-xl bg-[#8F1D2C]/8 border border-[#8F1D2C]/22 p-3.5 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#8F1D2C] flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4" />
                {recapTab === 'yesterday' ? 'Chhoot Gaya / Fulfill Today' : 'Pending Today'} ({activeRecap.missed.length})
              </span>
              {activeRecap.missed.length === 0 ? (
                <p className="text-xs font-semibold text-[#2F6F4E]">Shabaash! Kuch bhi miss nahi hua 🎉</p>
              ) : (
                <ul className="space-y-1.5">
                  {activeRecap.missed.map((m) => (
                    <li
                      key={m.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-[var(--bg-card)] px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-[var(--text-primary)] truncate">{m.label}</p>
                        <p className="text-[var(--text-secondary)] truncate">{m.detail}</p>
                      </div>
                      <Link href={m.href} className="shrink-0">
                        <Button size="sm" variant="secondary" className="min-h-8 px-2.5 text-[11px]">
                          {m.ctaLabel || 'Fix'}
                        </Button>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </Card>

      {/* Simple 3-Card Focus Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="space-y-2 border-t-4 border-t-[var(--accent-primary)]">
          <div className="flex items-center justify-between">
            <Badge variant={todayPlan.isRestDay ? 'cyan' : 'lime'}>Today&apos;s Split</Badge>
            <span className="text-xs text-[var(--text-secondary)]">{enabledCount} exercises</span>
          </div>
          <h3 className="font-display text-2xl font-extrabold uppercase leading-tight">{todayPlan.title}</h3>
          <p className="text-xs text-[var(--text-secondary)]">{todayPlan.focus}</p>
          <div className="pt-2">
            <Link href="/today">
              <Button variant="secondary" size="sm" className="w-full">
                Open Workout Plan
              </Button>
            </Link>
          </div>
        </Card>

        <Card className="space-y-3 border-t-4 border-t-[var(--accent-secondary)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">Daily Fuel</span>
            <Link href="/nutrition" className="text-xs font-bold text-[var(--accent-primary)] hover:underline">Log →</Link>
          </div>
          <div>
            <p className="font-display text-3xl font-extrabold tabular-nums">
              {formatNumber(kcal)} <span className="text-sm font-sans font-normal text-[var(--text-secondary)]">/ {profile.dailyCalorieTarget} kcal</span>
            </p>
            <div className="h-2.5 w-full rounded-full bg-[var(--bg-elevated)] mt-2 overflow-hidden">
              <div className="h-full rounded-full bg-[var(--accent-primary)] transition-all" style={{ width: `${calPct}%` }} />
            </div>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Protein: <strong className="text-[var(--text-primary)]">{protein}g</strong> / {profile.dailyProteinTargetG}g · Water: <strong className="text-[var(--text-primary)]">{(waterMl / 1000).toFixed(1)} L</strong>
          </p>
        </Card>

        <Card className="flex flex-col justify-between gap-3 border-t-4 border-t-[#2F6F4E]">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">Quick Log</span>
          <div className="grid grid-cols-2 gap-2">
            <Link href="/measurements">
              <Button variant="secondary" size="sm" className="w-full justify-start">
                <Scale className="h-3.5 w-3.5 text-[var(--accent-primary)]" /> Weight
              </Button>
            </Link>
            <Link href="/nutrition">
              <Button variant="secondary" size="sm" className="w-full justify-start">
                <Utensils className="h-3.5 w-3.5 text-[var(--accent-primary)]" /> Meal
              </Button>
            </Link>
            <Link href="/water">
              <Button variant="secondary" size="sm" className="w-full justify-start">
                <Droplets className="h-3.5 w-3.5 text-[var(--accent-primary)]" /> Water
              </Button>
            </Link>
            <Link href="/sleep">
              <Button variant="secondary" size="sm" className="w-full justify-start">
                <Moon className="h-3.5 w-3.5 text-[var(--accent-primary)]" /> Sleep
              </Button>
            </Link>
          </div>
          <p className="text-[11px] text-[var(--text-secondary)] flex items-center gap-1">
            <Flame className="h-3.5 w-3.5 text-[var(--accent-primary)]" /> All logs auto-save safely on your device.
          </p>
        </Card>
      </div>
    </motion.div>
  );
}
