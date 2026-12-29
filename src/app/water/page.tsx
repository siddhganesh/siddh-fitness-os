'use client';

import React, { useMemo, useState } from 'react';
import { Droplets, Plus, Trash2 } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { Button, Card, EmptyState, Input, PageHeader, StatCard } from '@/components/ui/primitives';

export default function WaterTrackerPage() {
  const { state, today, addWaterLog, deleteWaterLog, pushToast } = useApp();
  const [customMl, setCustomMl] = useState(350);

  const todayLogs = useMemo(
    () => state.waterLogs.filter((w) => w.logDate === today),
    [state.waterLogs, today]
  );
  const totalMl = todayLogs.reduce((s, w) => s + w.amountMl, 0);
  const goalMl = Math.round(state.profile.dailyWaterTargetL * 1000);
  const pct = Math.min(100, Math.round((totalMl / Math.max(1, goalMl)) * 100));

  const logQuick = (ml: number) => {
    addWaterLog(ml, today);
    pushToast(`+${ml} ml logged`, 'success', `Daily total: ${((totalMl + ml) / 1000).toFixed(2)} L`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Daily Hydration"
        title="Water Tracker"
        subtitle={`Target: ${state.profile.dailyWaterTargetL} L/day — hydrate early at 7:15 AM, carry a bottle to class, and sip steadily through your evening workout.`}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Consumed Today" value={`${(totalMl / 1000).toFixed(2)} L`} subvalue={`${totalMl} ml logged`} accent="cyan" icon={<Droplets className="h-4 w-4 text-[var(--accent-secondary)]" />} />
        <StatCard label="Daily Goal" value={`${state.profile.dailyWaterTargetL} L`} subvalue={`${Math.max(0, goalMl - totalMl)} ml remaining`} />
        <StatCard label="Completion" value={`${pct}%`} subvalue={pct >= 100 ? 'Goal achieved!' : 'Keep sipping steadily'} accent={pct >= 100 ? 'success' : 'lime'} />
      </div>

      <Card className="space-y-4">
        <div className="h-4 w-full rounded-full bg-[var(--bg-secondary)] overflow-hidden">
          <div className="h-full rounded-full bg-[var(--accent-secondary)] transition-all duration-300" style={{ width: `${pct}%` }} />
        </div>
        <div className="flex flex-wrap gap-2">
          {[250, 350, 500, 750, 1000].map((ml) => (
            <Button key={ml} variant="secondary" onClick={() => logQuick(ml)}>
              <Plus className="h-4 w-4 text-[var(--accent-secondary)]" /> {ml} ml
            </Button>
          ))}
        </div>
        <div className="flex gap-2 max-w-xs">
          <Input type="number" step="50" min="50" value={customMl} onChange={(e) => setCustomMl(Number(e.target.value) || 0)} />
          <Button onClick={() => customMl > 0 && logQuick(customMl)}>Add ml</Button>
        </div>
      </Card>

      {todayLogs.length === 0 ? (
        <EmptyState
          icon={<Droplets className="h-6 w-6" />}
          title="No Hydration Logged Today"
          description="Tap any quick button above to track your water intake throughout the day."
        />
      ) : (
        <Card className="space-y-2">
          <h2 className="font-display text-xl font-bold uppercase mb-2">Today&apos;s Entries</h2>
          {todayLogs.map((w) => (
            <div key={w.id} className="flex items-center justify-between rounded-xl bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm">
              <div>
                <span className="font-mono font-bold text-[var(--accent-secondary)]">{w.amountMl} ml</span>
                <span className="text-xs text-[var(--text-secondary)] ml-3">
                  {new Date(w.loggedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-[#8F1D2C]" onClick={() => deleteWaterLog(w.id)} aria-label="Remove water entry">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
