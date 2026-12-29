'use client';

import React, { useState } from 'react';
import { CheckCircle2, Save, Shield } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { Badge, Button, Card, Input, PageHeader, Select, Textarea } from '@/components/ui/primitives';
import { cmToFeetInches } from '@/lib/utils';
import type { DayOfWeek, UserProfile } from '@/types';

export default function PrivateProfilePage() {
  const { state, updateProfile, pushToast } = useApp();
  const [form, setForm] = useState<UserProfile>(state.profile);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ ...form, onboardingCompleted: form.heightConfirmed && form.trainingExperience !== 'unconfirmed' });
    pushToast('Profile saved', 'success', 'All dashboard targets updated.');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        eyebrow="Private Single-User Configuration"
        title="Private Profile"
        subtitle="Preconfigured for Siddh. Every field is editable—confirm your assumed height and training experience below."
        actions={
          <Badge variant="lime">
            <Shield className="h-3 w-3" /> Private OS
          </Badge>
        }
      />

      <form onSubmit={handleSave} className="space-y-5">
        <Card className="space-y-4">
          <h2 className="font-display text-xl font-bold uppercase">Biometrics & Targets</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <div><label className="uppercase text-[10px] text-[var(--text-secondary)]">Name</label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1" /></div>
            <div><label className="uppercase text-[10px] text-[var(--text-secondary)]">Current Weight (kg)</label><Input type="number" step="0.1" value={form.currentWeightKg} onChange={(e) => setForm({ ...form, currentWeightKg: Number(e.target.value) || 0 })} className="mt-1" /></div>
            <div>
              <label className="uppercase text-[10px] text-[var(--text-secondary)]">
                Height (cm) — {cmToFeetInches(form.heightCm)}
              </label>
              <Input type="number" step="0.1" value={form.heightCm} onChange={(e) => setForm({ ...form, heightCm: Number(e.target.value) || 0 })} className="mt-1" />
            </div>
            <div><label className="uppercase text-[10px] text-[var(--text-secondary)]">Target Weight 1 (kg)</label><Input type="number" step="0.1" value={form.targetWeight1Kg} onChange={(e) => setForm({ ...form, targetWeight1Kg: Number(e.target.value) || 0 })} className="mt-1" /></div>
            <div><label className="uppercase text-[10px] text-[var(--text-secondary)]">Target Weight 2 (kg)</label><Input type="number" step="0.1" value={form.targetWeight2Kg} onChange={(e) => setForm({ ...form, targetWeight2Kg: Number(e.target.value) || 0 })} className="mt-1" /></div>
            <div>
              <label className="uppercase text-[10px] text-[var(--text-secondary)]">Training Experience</label>
              <Select
                value={form.trainingExperience}
                onChange={(e) => setForm({ ...form, trainingExperience: e.target.value as UserProfile['trainingExperience'] })}
                className="mt-1"
              >
                <option value="unconfirmed">Confirm during onboarding</option>
                <option value="beginner">Beginner (&lt; 6 months)</option>
                <option value="novice">Novice (6–18 months)</option>
                <option value="intermediate">Intermediate (1.5–4 years)</option>
                <option value="advanced">Advanced (4+ years)</option>
              </Select>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={form.heightConfirmed}
              onChange={(e) => setForm({ ...form, heightConfirmed: e.target.checked })}
              className="h-4 w-4 rounded"
            />
            <CheckCircle2 className={`h-4 w-4 ${form.heightConfirmed ? 'text-[#2F6F4E]' : 'text-[var(--text-secondary)]'}`} />
            I confirm my height ({form.heightCm} cm / {cmToFeetInches(form.heightCm)}) is accurate.
          </label>
        </Card>

        <Card className="space-y-4">
          <h2 className="font-display text-xl font-bold uppercase">Daily Fuel & Recovery Targets</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
            <div><label className="uppercase text-[10px] text-[var(--text-secondary)]">Calories (kcal)</label><Input type="number" value={form.dailyCalorieTarget} onChange={(e) => setForm({ ...form, dailyCalorieTarget: Number(e.target.value) || 0 })} className="mt-1" /></div>
            <div><label className="uppercase text-[10px] text-[var(--text-secondary)]">Protein (g)</label><Input type="number" value={form.dailyProteinTargetG} onChange={(e) => setForm({ ...form, dailyProteinTargetG: Number(e.target.value) || 0 })} className="mt-1" /></div>
            <div><label className="uppercase text-[10px] text-[var(--text-secondary)]">Carbs (g)</label><Input type="number" value={form.dailyCarbTargetG} onChange={(e) => setForm({ ...form, dailyCarbTargetG: Number(e.target.value) || 0 })} className="mt-1" /></div>
            <div><label className="uppercase text-[10px] text-[var(--text-secondary)]">Fats (g)</label><Input type="number" value={form.dailyFatTargetG} onChange={(e) => setForm({ ...form, dailyFatTargetG: Number(e.target.value) || 0 })} className="mt-1" /></div>
            <div><label className="uppercase text-[10px] text-[var(--text-secondary)]">Water (L)</label><Input type="number" step="0.1" value={form.dailyWaterTargetL} onChange={(e) => setForm({ ...form, dailyWaterTargetL: Number(e.target.value) || 0 })} className="mt-1" /></div>
            <div><label className="uppercase text-[10px] text-[var(--text-secondary)]">Sleep (h)</label><Input type="number" step="0.5" value={form.dailySleepTargetH} onChange={(e) => setForm({ ...form, dailySleepTargetH: Number(e.target.value) || 0 })} className="mt-1" /></div>
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="font-display text-xl font-bold uppercase">Lifestyle, Diet & Training Context</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div><label className="uppercase text-[10px] text-[var(--text-secondary)]">Primary Goal</label><Input value={form.primaryGoal} onChange={(e) => setForm({ ...form, primaryGoal: e.target.value })} className="mt-1" /></div>
            <div><label className="uppercase text-[10px] text-[var(--text-secondary)]">Long-Term Goal</label><Input value={form.longTermGoal} onChange={(e) => setForm({ ...form, longTermGoal: e.target.value })} className="mt-1" /></div>
            <div>
              <label className="uppercase text-[10px] text-[var(--text-secondary)]">Rest Day</label>
              <Select value={form.restDay} onChange={(e) => setForm({ ...form, restDay: e.target.value as DayOfWeek })} className="mt-1">
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </Select>
            </div>
            <div><label className="uppercase text-[10px] text-[var(--text-secondary)]">Training Days / Week</label><Input type="number" min={1} max={7} value={form.trainingFrequencyDays} onChange={(e) => setForm({ ...form, trainingFrequencyDays: Number(e.target.value) || 6 })} className="mt-1" /></div>
            <div className="sm:col-span-2"><label className="uppercase text-[10px] text-[var(--text-secondary)]">Diet Preference</label><Textarea rows={2} value={form.dietPreference} onChange={(e) => setForm({ ...form, dietPreference: e.target.value })} className="mt-1" /></div>
            <div><label className="uppercase text-[10px] text-[var(--text-secondary)]">Equipment Notes</label><Input value={form.equipmentNotes} onChange={(e) => setForm({ ...form, equipmentNotes: e.target.value })} className="mt-1" /></div>
            <div><label className="uppercase text-[10px] text-[var(--text-secondary)]">Current Injuries</label><Input value={form.currentInjuries} onChange={(e) => setForm({ ...form, currentInjuries: e.target.value })} className="mt-1" /></div>
            <div><label className="uppercase text-[10px] text-[var(--text-secondary)]">Timezone</label><Input value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })} className="mt-1" /></div>
            <div><label className="uppercase text-[10px] text-[var(--text-secondary)]">Currency / Units</label><Input value={`${form.currency} · ${form.weightUnit} / ${form.lengthUnit} / ${form.volumeUnit}`} disabled className="mt-1" /></div>
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" size="lg">
            <Save className="h-4 w-4" /> Save Profile Changes
          </Button>
        </div>
      </form>
    </div>
  );
}
