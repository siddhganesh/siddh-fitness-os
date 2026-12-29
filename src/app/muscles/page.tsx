'use client';

import React, { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Activity } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { Card, EmptyState, PageHeader } from '@/components/ui/primitives';
import { MuscleAnatomySvg } from '@/components/ui/muscle-anatomy-svg';
import { computeWeeklyMuscleSets } from '@/lib/calculations';
import type { MuscleGroup } from '@/types';

export default function MuscleAnalyticsPage() {
  const { state, nowMs, exerciseMap } = useApp();

  const weeklySets = useMemo(
    () => computeWeeklyMuscleSets(state.sessions, exerciseMap, 7, nowMs),
    [state.sessions, exerciseMap, nowMs]
  );

  const chartData = useMemo(
    () =>
      Object.entries(weeklySets)
        .map(([muscle, val]) => ({
          muscle,
          direct: val.direct,
          secondary: val.secondary,
          total: Math.round(val.total * 10) / 10,
        }))
        .sort((a, b) => b.total - a.total),
    [weeklySets]
  );

  const intensityMap = useMemo(() => {
    const max = Math.max(1, ...chartData.map((d) => d.total));
    const map: Partial<Record<MuscleGroup, number>> = {};
    for (const d of chartData) {
      map[d.muscle as MuscleGroup] = d.total / max;
    }
    return map;
  }, [chartData]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="7-Day Stimulus & Fatigue Map"
        title="Muscle Analytics"
        subtitle="Effective working sets completed in the past 7 days (direct sets = 1.0, secondary synergist sets = 0.5). Heatmap reflects real logged sessions only."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-5">
          <h2 className="font-display text-xl font-bold uppercase mb-3">7-Day Stimulus Heatmap</h2>
          <MuscleAnatomySvg intensityMap={intensityMap} />
          <div className="mt-4 flex items-center justify-center gap-4 text-[11px] text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#DFE6E3] border border-[#9FB2AC]" /> Untrained
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#9FB2AC]" /> Moderate
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#5D0D18]" /> High Focus
            </span>
          </div>
        </Card>

        <Card className="lg:col-span-7 flex flex-col">
          <h2 className="font-display text-xl font-bold uppercase mb-3">Effective Weekly Sets</h2>
          {chartData.length === 0 ? (
            <div className="flex-1 flex items-center justify-center py-8">
              <EmptyState
                icon={<Activity className="h-6 w-6" />}
                title="No Weekly Volume Yet"
                description="Complete a workout session to visualize direct and secondary muscle group volume across your A/B split."
              />
            </div>
          ) : (
            <div className="h-[360px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ left: 28, right: 16 }}>
                  <CartesianGrid stroke="rgba(159,178,172,0.35)" horizontal={false} />
                  <XAxis type="number" stroke="#4D5E59" fontSize={12} />
                  <YAxis type="category" dataKey="muscle" stroke="#4D5E59" fontSize={11} width={100} />
                  <Tooltip
                    contentStyle={{
                      background: '#FFFFFF',
                      border: '1px solid #9FB2AC',
                      borderRadius: 12,
                      color: '#2B1115',
                    }}
                  />
                  <Bar dataKey="direct" name="Direct sets" stackId="a" fill="#5D0D18" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="secondary" name="Secondary (0.5x)" stackId="a" fill="#9FB2AC" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
