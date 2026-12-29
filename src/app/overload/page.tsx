'use client';

import React, { useMemo } from 'react';
import { ArrowUpRight, Info, TrendingUp } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { Badge, Card, PageHeader } from '@/components/ui/primitives';
import { computeOverloadRecommendation } from '@/lib/calculations';

export default function ProgressiveOverloadPage() {
  const { state, exerciseMap } = useApp();

  const recommendations = useMemo(() => {
    const seen = new Set<string>();
    const list = [];
    for (const day of state.plans) {
      for (const pe of day.exercises) {
        if (!pe.isEnabled || seen.has(pe.exerciseId)) continue;
        seen.add(pe.exerciseId);
        const ex = exerciseMap.get(pe.exerciseId);
        if (!ex) continue;
        list.push({
          day: day.dayOfWeek,
          rec: computeOverloadRecommendation(ex, pe.targetRepMin, pe.targetRepMax, state.sessions),
        });
      }
    }
    return list;
  }, [state.plans, state.sessions, exerciseMap]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Intelligent Double-Progression Coach"
        title="Progressive Overload"
        subtitle="Real-time load and repetition recommendations derived strictly from your completed independent sets, assistance count, and pain notes."
      />

      <Card className="bg-[var(--accent-secondary)]/8 border-[var(--accent-secondary)]/25 flex items-start gap-2.5 text-xs text-[var(--text-secondary)]">
        <Info className="h-4 w-4 text-[var(--accent-secondary)] shrink-0 mt-0.5" />
        <span>
          <strong>Coach Rule:</strong> Assisted repetitions never unlock a weight increase. Clear the top of your target rep range independently across all working sets with clean form before stepping up (+2.5 kg compounds / +1.25 kg isolations).
        </span>
      </Card>

      <div className="os-table-wrapper bg-[var(--bg-card)]" role="region" aria-label="Progressive overload recommendations" tabIndex={0}>
        <table className="os-table">
          <thead>
            <tr>
              <th>Exercise</th>
              <th>Day</th>
              <th>Last Load</th>
              <th>Indep / Asst</th>
              <th>Action</th>
              <th>Target Next</th>
              <th>Reasoning</th>
            </tr>
          </thead>
          <tbody>
            {recommendations.map(({ day, rec }) => (
              <tr key={rec.exerciseId}>
                <th className="font-semibold text-[var(--text-primary)] whitespace-nowrap">{rec.exerciseName}</th>
                <td className="text-[var(--text-secondary)] whitespace-nowrap">{day.slice(0, 3)}</td>
                <td className="font-mono tabular-nums whitespace-nowrap">
                  {rec.lastWeightKg > 0 ? `${rec.lastWeightKg} kg` : '—'}
                </td>
                <td className="font-mono tabular-nums whitespace-nowrap">
                  {rec.lastWeightKg > 0 ? `${rec.lastIndependentRepsAvg} / ${rec.lastAssistedRepsTotal}a` : '—'}
                </td>
                <td className="whitespace-nowrap">
                  <Badge
                    variant={
                      rec.action === 'increase_weight'
                        ? 'lime'
                        : rec.action === 'consolidate'
                        ? 'warning'
                        : rec.action === 'build_reps'
                        ? 'cyan'
                        : 'neutral'
                    }
                  >
                    {rec.action === 'increase_weight' && <ArrowUpRight className="h-3 w-3" />}
                    {rec.action === 'build_reps' && <TrendingUp className="h-3 w-3" />}
                    {rec.action.replace('_', ' ')}
                  </Badge>
                </td>
                <td className="font-mono font-semibold text-[var(--accent-primary)] whitespace-nowrap">
                  {rec.recommendedWeightKg > 0 ? `${rec.recommendedWeightKg} kg · ` : ''}
                  {rec.recommendedRepTarget}
                </td>
                <td className="text-xs text-[var(--text-secondary)] max-w-sm">{rec.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
