'use client';

import React, { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Moon, Plus, Trash2 } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { Badge, Button, Card, EmptyState, Input, PageHeader, StatCard } from '@/components/ui/primitives';
import { calcSleepDurationHours } from '@/lib/utils';

export default function SleepTrackerPage() {
  const { state, today, upsertSleepLog, deleteSleepLog, pushToast } = useApp();
  const [logDate, setLogDate] = useState(today);
  React.useEffect(() => {
    setLogDate(today);
  }, [today]);
  const [bedtime, setBedtime] = useState('01:00');
  const [wakeTime, setWakeTime] = useState('07:00');
  const [quality, setQuality] = useState(3);
  const [notes, setNotes] = useState('');

  const avgHours = useMemo(() => {
    if (state.sleepLogs.length === 0) return null;
    const sum = state.sleepLogs.slice(0, 7).reduce((s, l) => s + l.durationHours, 0);
    return Math.round((sum / Math.min(7, state.sleepLogs.length)) * 100) / 100;
  }, [state.sleepLogs]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const durationHours = calcSleepDurationHours(bedtime, wakeTime);
    upsertSleepLog({ logDate, bedtime, wakeTime, durationHours, quality, notes });
    setNotes('');
    pushToast('Sleep logged', 'success', `${durationHours.toFixed(2)} hours recorded.`);
  };

  const chartData = useMemo(
    () => [...state.sleepLogs].slice(0, 14).reverse().map((s) => ({ date: s.logDate.slice(5), hours: s.durationHours })),
    [state.sleepLogs]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Recovery & Circadian Shift"
        title="Sleep Tracker"
        subtitle="Gradually shift bedtime from 1:00 AM toward 11:30 PM (15 minutes earlier every 4–5 days) to unlock deeper hypertrophy recovery."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Last Night" value={state.sleepLogs[0] ? `${state.sleepLogs[0].durationHours.toFixed(1)} h` : '—'} subvalue={state.sleepLogs[0] ? `${state.sleepLogs[0].bedtime} → ${state.sleepLogs[0].wakeTime}` : 'No entry yet'} accent="cyan" icon={<Moon className="h-4 w-4 text-[#5D0D18]" />} />
        <StatCard label="7-Day Average" value={avgHours !== null ? `${avgHours.toFixed(1)} h` : '—'} subvalue={`Goal: ${state.profile.dailySleepTargetH} h/night`} accent="lime" />
        <StatCard label="Bedtime Goal" value="11:30 PM" subvalue="Current baseline: 1:00 AM (-90 min)" />
      </div>

      {/* Gradual Sleep Shift Ladder */}
      <Card className="space-y-3">
        <h2 className="font-display text-xl font-bold uppercase">Gradual Sleep Improvement Plan</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 text-center text-xs">
          {['1:00 AM', '12:45 AM', '12:30 AM', '12:15 AM', '12:00 AM', '11:45 PM', '11:30 PM'].map((step, i) => (
            <div key={step} className={`rounded-xl border p-2.5 ${i === 0 ? 'bg-[var(--bg-secondary)] border-[#A16207]/40' : i === 6 ? 'bg-[var(--accent-primary)]/12 border-[var(--accent-primary)]/40' : 'bg-[var(--bg-secondary)] border-[var(--border-subtle)]'}`}>
              <p className="text-[10px] uppercase text-[var(--text-secondary)]">Step {i + 1}</p>
              <p className="font-mono font-bold mt-0.5">{step}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="font-display text-xl font-bold uppercase mb-3">Log Sleep</h2>
        <form onSubmit={handleSave} className="grid grid-cols-2 sm:grid-cols-5 gap-3 items-end">
          <div>
            <label className="text-[11px] uppercase text-[var(--text-secondary)]">Date</label>
            <Input type="date" value={logDate} onChange={(e) => setLogDate(e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-[11px] uppercase text-[var(--text-secondary)]">Bedtime</label>
            <Input type="time" value={bedtime} onChange={(e) => setBedtime(e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-[11px] uppercase text-[var(--text-secondary)]">Wake Time</label>
            <Input type="time" value={wakeTime} onChange={(e) => setWakeTime(e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-[11px] uppercase text-[var(--text-secondary)]">Quality (1–5)</label>
            <Input type="number" min={1} max={5} value={quality} onChange={(e) => setQuality(Number(e.target.value) || 3)} className="mt-1" />
          </div>
          <Button type="submit" className="col-span-2 sm:col-span-1">
            <Plus className="h-4 w-4" /> Save
          </Button>
          <div className="col-span-2 sm:col-span-5">
            <Input placeholder="Optional sleep notes (screen time, caffeine, wakeups)..." value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
        </form>
      </Card>

      {chartData.length > 0 && (
        <Card>
          <h2 className="font-display text-xl font-bold uppercase mb-3">Sleep Duration Trend</h2>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid stroke="rgba(159,178,172,0.35)" vertical={false} />
                <XAxis dataKey="date" stroke="#4D5E59" fontSize={12} />
                <YAxis stroke="#4D5E59" fontSize={12} domain={[0, 10]} />
                <Tooltip contentStyle={{ background: '#FFFFFF', border: '1px solid #9FB2AC', borderRadius: 12, color: '#2B1115' }} />
                <Bar dataKey="hours" fill="#9FB2AC" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {state.sleepLogs.length === 0 ? (
        <EmptyState icon={<Moon className="h-6 w-6" />} title="No Sleep Entries Yet" description="Start logging last night’s bedtime and wake time to track recovery and circadian progress." />
      ) : (
        <Card className="space-y-2">
          {state.sleepLogs.map((s) => (
            <div key={s.id} className="flex items-center justify-between gap-3 rounded-xl bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm">
              <div className="min-w-0">
                <p className="font-semibold">
                  {s.logDate} · <span className="font-mono text-[var(--accent-primary)]">{s.durationHours.toFixed(2)} h</span>
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  {s.bedtime} → {s.wakeTime} · Quality {s.quality}/5 {s.notes ? `· ${s.notes}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Badge variant={s.durationHours >= 7.5 ? 'success' : s.durationHours >= 6 ? 'warning' : 'error'}>
                  {s.durationHours >= 7.5 ? 'Optimal' : s.durationHours >= 6 ? 'Fair' : 'Low'}
                </Badge>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-[#8F1D2C]" onClick={() => deleteSleepLog(s.id)} aria-label="Delete sleep log">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
