'use client';

import React, { useMemo } from 'react';
import { Trophy, ShieldCheck } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { Card, EmptyState, PageHeader } from '@/components/ui/primitives';
import { computePersonalRecords } from '@/lib/calculations';
import { formatNumber } from '@/lib/utils';

export default function PersonalRecordsPage() {
  const { state, exerciseMap } = useApp();
  const prs = useMemo(
    () => computePersonalRecords(state.sessions, exerciseMap, state.profile.currentWeightKg),
    [state.sessions, exerciseMap, state.profile.currentWeightKg]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Verified Independent Strength"
        title="Personal Records"
        subtitle="Strict integrity rule: only fully independent repetitions qualify. Assisted sets and machine counterweight sets are permanently excluded from PRs."
      />

      <Card className="bg-[var(--accent-primary)]/8 border-[var(--accent-primary)]/25 flex items-center gap-2.5 text-xs text-[var(--text-primary)]">
        <ShieldCheck className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
        Estimated 1RM uses the Epley formula strictly on independent repetitions (`weight × (1 + reps / 30)`).
      </Card>

      {prs.length === 0 ? (
        <EmptyState
          icon={<Trophy className="h-6 w-6" />}
          title="No Personal Records Recorded Yet"
          description="Your first completed independent working set will establish verified strength baselines here."
        />
      ) : (
        <div className="os-table-wrapper bg-[var(--bg-card)]" role="region" aria-label="Personal records table" tabIndex={0}>
          <table className="os-table">
            <thead>
              <tr>
                <th>Exercise</th>
                <th>Best Load × Indep Reps</th>
                <th>Est. 1RM (Epley)</th>
                <th>Best Single-Set Vol</th>
                <th>Max Indep Reps</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {prs.map((pr) => (
                <tr key={pr.exerciseId}>
                  <th className="font-semibold text-[var(--text-primary)] whitespace-nowrap">{pr.exerciseName}</th>
                  <td className="font-mono tabular-nums whitespace-nowrap">
                    {pr.bestWeightKg} kg × {pr.bestWeightReps}
                  </td>
                  <td className="font-mono font-bold text-[var(--accent-primary)] tabular-nums whitespace-nowrap">
                    {pr.bestEstimated1RMKg} kg
                  </td>
                  <td className="font-mono tabular-nums whitespace-nowrap">
                    {formatNumber(pr.bestSetVolumeKg)} kg
                  </td>
                  <td className="font-mono tabular-nums whitespace-nowrap">{pr.bestTotalRepsSingleSet}</td>
                  <td className="text-xs text-[var(--text-secondary)] whitespace-nowrap">
                    {new Date(pr.achievedAt).toLocaleDateString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
