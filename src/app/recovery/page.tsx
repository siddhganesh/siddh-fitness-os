'use client';

import React, { useMemo, useState } from 'react';
import { HeartPulse, Plus } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { Badge, Button, Card, EmptyState, Input, PageHeader, StatCard, Textarea } from '@/components/ui/primitives';
import { computeRecoveryScore } from '@/lib/calculations';
import { todayISO } from '@/lib/utils';

export default function RecoveryCenterPage() {
  const { state, nowMs, addRecoveryLog, pushToast } = useApp();
  const [logDate, setLogDate] = useState('2026-12-29');

  React.useEffect(() => {
    if (nowMs > 0) setLogDate(todayISO(state.profile.timezone));
  }, [nowMs, state.profile.timezone]);
  const [soreness, setSoreness] = useState(2);
  const [stress, setStress] = useState(2);
  const [energy, setEnergy] = useState(4);
  const [motivation, setMotivation] = useState(4);
  const [jointPainNotes, setJointPainNotes] = useState('');
  const [notes, setNotes] = useState('');

  const recentCount = useMemo(() => {
    if (nowMs <= 0) return 0;
    const cutoff = nowMs - 7 * 86400_000;
    return state.sessions.filter((s) => s.status === 'completed' && new Date(s.startedAt).getTime() >= cutoff).length;
  }, [state.sessions, nowMs]);

  const readiness = useMemo(
    () => computeRecoveryScore(state.sleepLogs[0] ?? null, state.recoveryLogs[0] ?? null, recentCount),
    [state.sleepLogs, state.recoveryLogs, recentCount]
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    addRecoveryLog({ logDate, soreness, stress, energy, motivation, jointPainNotes, notes });
    setJointPainNotes('');
    setNotes('');
    pushToast('Readiness check-in saved', 'success');
  };

  const RatingRow = ({
    label,
    value,
    onChange,
    lowHint,
    highHint,
  }: {
    label: string;
    value: number;
    onChange: (n: number) => void;
    lowHint: string;
    highHint: string;
  }) => (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="font-semibold text-[var(--text-primary)]">{label}</span>
        <span className="text-[var(--text-secondary)]">
          {lowHint} → {highHint}
        </span>
      </div>
      <div className="grid grid-cols-5 gap-1.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={`h-9 rounded-lg border text-sm font-bold cursor-pointer ${
              value === n
                ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] border-[var(--accent-primary)]'
                : 'bg-[var(--bg-secondary)] border-[var(--border-subtle)]'
            }`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Readiness & Fatigue Monitoring"
        title="Recovery Center"
        subtitle="Track soreness, stress, energy, motivation, and joint discomfort so high training frequency stays sustainable toward 2028."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Readiness Score"
          value={readiness.score !== null ? `${readiness.score}/100` : 'No Data'}
          subvalue={readiness.status}
          accent={readiness.score !== null && readiness.score >= 70 ? 'success' : 'warning'}
          icon={<HeartPulse className="h-4 w-4 text-[var(--accent-primary)]" />}
        />
        <StatCard label="Sessions (7d)" value={`${recentCount}/${state.profile.trainingFrequencyDays}`} subvalue="Weekly split exposure" accent="cyan" />
        <StatCard label="Coach Summary" value={readiness.status} subvalue={readiness.summary} />
      </div>

      <Card>
        <h2 className="font-display text-xl font-bold uppercase mb-4">Daily Readiness Check-In</h2>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="max-w-xs">
            <label className="text-[11px] uppercase text-[var(--text-secondary)]">Date</label>
            <Input type="date" value={logDate} onChange={(e) => setLogDate(e.target.value)} className="mt-1" />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <RatingRow label="Muscle Soreness" value={soreness} onChange={setSoreness} lowHint="Fresh" highHint="Very sore" />
            <RatingRow label="Life / Study Stress" value={stress} onChange={setStress} lowHint="Calm" highHint="High" />
            <RatingRow label="Physical Energy" value={energy} onChange={setEnergy} lowHint="Drained" highHint="Charged" />
            <RatingRow label="Training Motivation" value={motivation} onChange={setMotivation} lowHint="Low" highHint="Locked in" />
          </div>
          <Input placeholder="Any joint pain or discomfort (shoulders, elbows, knees, lower back)..." value={jointPainNotes} onChange={(e) => setJointPainNotes(e.target.value)} />
          <Textarea rows={2} placeholder="Additional recovery notes (mobility, stretching, nap, digestion)..." value={notes} onChange={(e) => setNotes(e.target.value)} />
          <Button type="submit">
            <Plus className="h-4 w-4" /> Save Check-In
          </Button>
        </form>
      </Card>

      {state.recoveryLogs.length === 0 ? (
        <EmptyState icon={<HeartPulse className="h-6 w-6" />} title="No Recovery Logs Yet" description="Submit your first readiness check-in above to start tracking trends." />
      ) : (
        <div className="space-y-2.5">
          {state.recoveryLogs.map((r) => (
            <Card key={r.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
              <div>
                <p className="font-semibold">{r.logDate}</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Soreness {r.soreness}/5 · Stress {r.stress}/5 · Energy {r.energy}/5 · Motivation {r.motivation}/5
                </p>
                {r.jointPainNotes && <p className="text-xs text-[#A16207] mt-1">Joint note: {r.jointPainNotes}</p>}
                {r.notes && <p className="text-xs text-[var(--text-secondary)] mt-0.5">{r.notes}</p>}
              </div>
              <Badge variant={r.energy >= 4 && r.stress <= 3 ? 'success' : 'warning'}>
                {r.energy >= 4 && r.stress <= 3 ? 'Ready' : 'Monitor'}
              </Badge>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
