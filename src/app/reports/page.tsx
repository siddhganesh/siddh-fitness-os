'use client';

import React, { useMemo } from 'react';
import { Download, Printer } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { Button, Card, PageHeader, StatCard } from '@/components/ui/primitives';
import { computePersonalRecords, computeSevenDayAverageWeight } from '@/lib/calculations';
import { formatNumber } from '@/lib/utils';

export default function ReportsPage() {
  const { state, nowMs, exerciseMap, pushToast } = useApp();

  const last7Sessions = useMemo(() => {
    if (nowMs <= 0) return [];
    const cutoff = nowMs - 7 * 86400_000;
    return state.sessions.filter((s) => s.status === 'completed' && new Date(s.startedAt).getTime() >= cutoff);
  }, [state.sessions, nowMs]);

  const weeklySets = last7Sessions.reduce((s, x) => s + x.totalWorkingSets, 0);
  const weeklyIndepVol = last7Sessions.reduce((s, x) => s + x.independentVolumeKg, 0);
  const weeklyAsstVol = last7Sessions.reduce((s, x) => s + x.assistedNominalVolumeKg, 0);
  const weightStats = useMemo(
    () => computeSevenDayAverageWeight(state.measurements, state.profile.currentWeightKg),
    [state.measurements, state.profile.currentWeightKg]
  );
  const prs = useMemo(
    () => computePersonalRecords(state.sessions, exerciseMap, state.profile.currentWeightKg),
    [state.sessions, exerciseMap, state.profile.currentWeightKg]
  );

  const exportCSV = () => {
    const header = 'Date,Title,WorkingSets,IndependentReps,AssistedReps,IndependentVolumeKg,AssistedNominalVolumeKg,DurationSec\n';
    const rows = state.sessions
      .filter((s) => s.status === 'completed')
      .map(
        (s) =>
          `${s.startedAt.slice(0, 10)},"${s.title}",${s.totalWorkingSets},${s.totalIndependentReps},${s.totalAssistedReps},${s.independentVolumeKg},${s.assistedNominalVolumeKg},${s.durationSeconds ?? 0}`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `siddh-fitness-workouts-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('CSV report downloaded', 'success');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Weekly & All-Time Review"
        title="Performance Reports"
        subtitle="Real calculated summaries for Sunday weekly check-ins. Export workout CSV or print a clean PDF snapshot."
        actions={
          <>
            <Button variant="secondary" onClick={exportCSV} className="no-print">
              <Download className="h-4 w-4" /> Export CSV
            </Button>
            <Button onClick={() => window.print()} className="no-print">
              <Printer className="h-4 w-4" /> Print Report
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Workouts (7d)" value={`${last7Sessions.length}/${state.profile.trainingFrequencyDays}`} accent="lime" />
        <StatCard label="Working Sets (7d)" value={weeklySets} accent="cyan" />
        <StatCard label="Indep Volume (7d)" value={`${formatNumber(weeklyIndepVol)} kg`} subvalue={`Asst nominal: ${formatNumber(weeklyAsstVol)} kg`} />
        <StatCard label="7-Day Avg Weight" value={weightStats.avgKg !== null ? `${weightStats.avgKg} kg` : '—'} subvalue={`Current: ${state.profile.currentWeightKg} kg`} />
      </div>

      <Card className="space-y-3">
        <h2 className="font-display text-2xl font-bold uppercase">All-Time OS Totals</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
          <div className="rounded-xl bg-[var(--bg-secondary)] p-3">
            <p className="text-[11px] text-[var(--text-secondary)] uppercase">Completed Sessions</p>
            <p className="font-mono text-2xl font-bold">{state.sessions.filter((s) => s.status === 'completed').length}</p>
          </div>
          <div className="rounded-xl bg-[var(--bg-secondary)] p-3">
            <p className="text-[11px] text-[var(--text-secondary)] uppercase">Verified PRs</p>
            <p className="font-mono text-2xl font-bold text-[var(--accent-primary)]">{prs.length}</p>
          </div>
          <div className="rounded-xl bg-[var(--bg-secondary)] p-3">
            <p className="text-[11px] text-[var(--text-secondary)] uppercase">Meal Logs</p>
            <p className="font-mono text-2xl font-bold">{state.mealLogs.length}</p>
          </div>
          <div className="rounded-xl bg-[var(--bg-secondary)] p-3">
            <p className="text-[11px] text-[var(--text-secondary)] uppercase">Diary Entries</p>
            <p className="font-mono text-2xl font-bold">{state.diaryEntries.length}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
