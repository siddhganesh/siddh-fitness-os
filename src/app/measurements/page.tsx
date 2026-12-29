'use client';

import React, { useMemo, useState } from 'react';
import { Line, LineChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Plus, Ruler, Trash2 } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { Button, Card, EmptyState, Input, PageHeader, StatCard } from '@/components/ui/primitives';
import { computeNavyBodyFatPct, computeSevenDayAverageWeight } from '@/lib/calculations';

export default function BodyMeasurementsPage() {
  const { state, today, addMeasurement, deleteMeasurement, pushToast } = useApp();
  const [measuredDate, setMeasuredDate] = useState(today);
  React.useEffect(() => {
    setMeasuredDate(today);
  }, [today]);
  const [weightKg, setWeightKg] = useState<string>(String(state.profile.currentWeightKg));
  const [chestCm, setChestCm] = useState('');
  const [waistCm, setWaistCm] = useState('');
  const [neckCm, setNeckCm] = useState('');
  const [shouldersCm, setShouldersCm] = useState('');
  const [leftArmCm, setLeftArmCm] = useState('');
  const [rightArmCm, setRightArmCm] = useState('');
  const [leftThighCm, setLeftThighCm] = useState('');
  const [rightThighCm, setRightThighCm] = useState('');
  const [leftCalfCm, setLeftCalfCm] = useState('');
  const [rightCalfCm, setRightCalfCm] = useState('');
  const [notes, setNotes] = useState('');

  const stats = useMemo(
    () => computeSevenDayAverageWeight(state.measurements, state.profile.currentWeightKg),
    [state.measurements, state.profile.currentWeightKg]
  );

  const chartData = useMemo(
    () =>
      state.measurements
        .filter((m) => m.weightKg && m.weightKg > 0)
        .sort((a, b) => a.measuredDate.localeCompare(b.measuredDate))
        .map((m) => ({ date: m.measuredDate.slice(5), weight: m.weightKg })),
    [state.measurements]
  );

  const toNum = (v: string) => (v.trim() === '' ? undefined : Number(v));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const neck = toNum(neckCm);
    const waist = toNum(waistCm);
    const bf = computeNavyBodyFatPct(state.profile.heightCm, neck, waist) ?? undefined;

    addMeasurement({
      measuredDate,
      weightKg: toNum(weightKg),
      chestCm: toNum(chestCm),
      waistCm: waist,
      neckCm: neck,
      shouldersCm: toNum(shouldersCm),
      leftArmCm: toNum(leftArmCm),
      rightArmCm: toNum(rightArmCm),
      leftThighCm: toNum(leftThighCm),
      rightThighCm: toNum(rightThighCm),
      leftCalfCm: toNum(leftCalfCm),
      rightCalfCm: toNum(rightCalfCm),
      bodyFatEstimatePct: bf,
      notes: notes || undefined,
    });
    setNotes('');
    pushToast('Measurement recorded', 'success', bf ? `Est. BF%: ${bf}% (US Navy)` : undefined);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Lean Bulk Body Tracker"
        title="Body Measurements"
        subtitle="Track morning fasted weight in kg and circumferences in cm. Optional neck + waist calculates an estimated US Navy body fat %."
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Current Weight" value={`${state.profile.currentWeightKg} kg`} accent="lime" />
        <StatCard label="7-Day Avg" value={stats.avgKg !== null ? `${stats.avgKg} kg` : '—'} subvalue={`${stats.count} weigh-in(s)`} accent="cyan" />
        <StatCard label="Remaining (P1)" value={`${Math.max(0, Math.round((state.profile.targetWeight1Kg - state.profile.currentWeightKg) * 10) / 10)} kg`} subvalue={`Target: ${state.profile.targetWeight1Kg} kg`} />
        <StatCard label="Latest Est. BF%" value={state.measurements.find((m) => m.bodyFatEstimatePct)?.bodyFatEstimatePct ? `${state.measurements.find((m) => m.bodyFatEstimatePct)?.bodyFatEstimatePct}%` : '—'} subvalue="Requires neck & waist" />
      </div>

      <Card>
        <h2 className="font-display text-xl font-bold uppercase mb-3">Log Weight & Measurements</h2>
        <form onSubmit={handleSave} className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 items-end text-xs">
          <div>
            <label className="text-[10px] uppercase text-[var(--text-secondary)]">Date</label>
            <Input type="date" value={measuredDate} onChange={(e) => setMeasuredDate(e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-[10px] uppercase text-[var(--text-secondary)]">Weight (kg)</label>
            <Input type="number" step="0.1" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-[10px] uppercase text-[var(--text-secondary)]">Neck (cm)</label>
            <Input type="number" step="0.1" value={neckCm} onChange={(e) => setNeckCm(e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-[10px] uppercase text-[var(--text-secondary)]">Waist (cm)</label>
            <Input type="number" step="0.1" value={waistCm} onChange={(e) => setWaistCm(e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-[10px] uppercase text-[var(--text-secondary)]">Chest (cm)</label>
            <Input type="number" step="0.1" value={chestCm} onChange={(e) => setChestCm(e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-[10px] uppercase text-[var(--text-secondary)]">Shoulders (cm)</label>
            <Input type="number" step="0.1" value={shouldersCm} onChange={(e) => setShouldersCm(e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-[10px] uppercase text-[var(--text-secondary)]">L Arm (cm)</label>
            <Input type="number" step="0.1" value={leftArmCm} onChange={(e) => setLeftArmCm(e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-[10px] uppercase text-[var(--text-secondary)]">R Arm (cm)</label>
            <Input type="number" step="0.1" value={rightArmCm} onChange={(e) => setRightArmCm(e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-[10px] uppercase text-[var(--text-secondary)]">L Thigh (cm)</label>
            <Input type="number" step="0.1" value={leftThighCm} onChange={(e) => setLeftThighCm(e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-[10px] uppercase text-[var(--text-secondary)]">R Thigh (cm)</label>
            <Input type="number" step="0.1" value={rightThighCm} onChange={(e) => setRightThighCm(e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-[10px] uppercase text-[var(--text-secondary)]">L Calf (cm)</label>
            <Input type="number" step="0.1" value={leftCalfCm} onChange={(e) => setLeftCalfCm(e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-[10px] uppercase text-[var(--text-secondary)]">R Calf (cm)</label>
            <Input type="number" step="0.1" value={rightCalfCm} onChange={(e) => setRightCalfCm(e.target.value)} className="mt-1" />
          </div>
          <div className="col-span-2 sm:col-span-3 lg:col-span-5">
            <Input placeholder="Optional note (morning fasted, post-rest day)..." value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          <Button type="submit" className="col-span-2 sm:col-span-1">
            <Plus className="h-4 w-4" /> Save
          </Button>
        </form>
      </Card>

      {chartData.length >= 2 && (
        <Card>
          <h2 className="font-display text-xl font-bold uppercase mb-3">Body Weight Trend</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid stroke="rgba(159,178,172,0.35)" vertical={false} />
                <XAxis dataKey="date" stroke="#4D5E59" fontSize={12} />
                <YAxis stroke="#4D5E59" fontSize={12} domain={['dataMin - 1', 'dataMax + 1']} />
                <Tooltip contentStyle={{ background: '#FFFFFF', border: '1px solid #9FB2AC', borderRadius: 12, color: '#2B1115' }} />
                <Line type="monotone" dataKey="weight" stroke="#5D0D18" strokeWidth={2.5} dot={{ r: 4, fill: '#5D0D18' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {state.measurements.length === 0 ? (
        <EmptyState icon={<Ruler className="h-6 w-6" />} title="No Measurements Logged Yet" description="Log your first morning weigh-in to start plotting your journey from 56 kg to 64 kg and 68 kg." />
      ) : (
        <div className="os-table-wrapper bg-[var(--bg-card)]" role="region" aria-label="Body measurements history" tabIndex={0}>
          <table className="os-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Weight</th>
                <th>Chest</th>
                <th>Waist</th>
                <th>Arms L/R</th>
                <th>Thighs L/R</th>
                <th>BF%</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {state.measurements.map((m) => (
                <tr key={m.id}>
                  <th className="whitespace-nowrap">{m.measuredDate}</th>
                  <td className="font-mono font-bold text-[var(--accent-primary)]">{m.weightKg ? `${m.weightKg} kg` : '—'}</td>
                  <td className="font-mono">{m.chestCm ?? '—'}</td>
                  <td className="font-mono">{m.waistCm ?? '—'}</td>
                  <td className="font-mono">{m.leftArmCm || m.rightArmCm ? `${m.leftArmCm ?? '-'} / ${m.rightArmCm ?? '-'}` : '—'}</td>
                  <td className="font-mono">{m.leftThighCm || m.rightThighCm ? `${m.leftThighCm ?? '-'} / ${m.rightThighCm ?? '-'}` : '—'}</td>
                  <td className="font-mono">{m.bodyFatEstimatePct ? `${m.bodyFatEstimatePct}%` : '—'}</td>
                  <td>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-[#8F1D2C]" onClick={() => deleteMeasurement(m.id)} aria-label="Delete measurement">
                      <Trash2 className="h-4 w-4" />
                    </Button>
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
