'use client';

import React, { useState } from 'react';
import { Bell, CheckCircle2, Circle, Sparkles, ShieldCheck, Wand2 } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { Badge, Button, Card, Input, PageHeader, Select } from '@/components/ui/primitives';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { generateId, minutesToHHMM, minutesToTimeLabel, timeToMinutes } from '@/lib/utils';
import type { RoutineItem, ScheduleGeneratorInput } from '@/types';

export default function DailyRoutinePage() {
  const {
    state,
    today,
    setSuggestedRoutine,
    approveSuggestedRoutine,
    toggleRoutineCompletion,
    pushToast,
  } = useApp();

  const completedIds = state.routineCompletions[today] || [];
  const [wizardOpen, setWizardOpen] = useState(false);
  const [approveOpen, setApproveOpen] = useState(false);

  const [form, setForm] = useState<ScheduleGeneratorInput>({
    freeTimeNotes: '4:00 PM to 6:00 PM flexible study or personal work',
    studyStart: '08:40',
    studyEnd: '14:00',
    workCommitments: 'None outside Data Analysis classes',
    travelDurationMin: 30,
    mealPrepAvailability: 'moderate',
    preferredMealCount: 4,
    gymStart: '19:20',
    gymEnd: '21:10',
    currentBedtime: '01:00',
    targetBedtime: '23:30',
    wakeTime: '07:00',
    foodPreferences: state.profile.dietPreference,
    budget: state.profile.dietBudget,
    weekendActivities: 'Sunday rest, walking, weekly review',
    healthLimitations: state.profile.currentInjuries,
    trainingExperience: state.profile.trainingExperience,
    equipment: state.profile.equipmentNotes,
  });

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const wakeMin = timeToMinutes(form.wakeTime);
    const studyStartMin = timeToMinutes(form.studyStart);
    const studyEndMin = timeToMinutes(form.studyEnd);
    const gymStartMin = timeToMinutes(form.gymStart);
    const gymEndMin = timeToMinutes(form.gymEnd);
    const bedMin = timeToMinutes(form.targetBedtime);
    const homeMin = gymEndMin + form.travelDurationMin;

    const generated: RoutineItem[] = [
      { id: generateId(), routineType: 'suggested', timeLabel: minutesToTimeLabel(wakeMin), startTime: minutesToHHMM(wakeMin), title: 'Wake up & morning check-in', category: 'sleep', isFixed: false, sortOrder: 1, reminderEnabled: false },
      { id: generateId(), routineType: 'suggested', timeLabel: minutesToTimeLabel(wakeMin + 15), startTime: minutesToHHMM(wakeMin + 15), title: 'Hydration (500 ml water)', category: 'hydration', isFixed: false, sortOrder: 2, reminderEnabled: false },
      { id: generateId(), routineType: 'suggested', timeLabel: minutesToTimeLabel(wakeMin + 30), startTime: minutesToHHMM(wakeMin + 30), title: 'High-protein Breakfast', category: 'meal', isFixed: false, sortOrder: 3, reminderEnabled: false },
      { id: generateId(), routineType: 'suggested', timeLabel: `${minutesToTimeLabel(studyStartMin)}–${minutesToTimeLabel(studyEndMin)}`, startTime: form.studyStart, endTime: form.studyEnd, title: 'Data Analysis classes, study & travel', category: 'study', isFixed: true, sortOrder: 4, reminderEnabled: false },
    ];

    if (form.preferredMealCount >= 4) {
      const midClass = Math.round((studyStartMin + studyEndMin) / 2);
      generated.push({
        id: generateId(),
        routineType: 'suggested',
        timeLabel: minutesToTimeLabel(midClass),
        startTime: minutesToHHMM(midClass),
        title: 'Portable snack (banana/peanuts/sattu), if permitted',
        category: 'meal',
        isFixed: false,
        sortOrder: 5,
        reminderEnabled: false,
      });
    }

    generated.push(
      { id: generateId(), routineType: 'suggested', timeLabel: minutesToTimeLabel(studyEndMin + 15), startTime: minutesToHHMM(studyEndMin + 15), title: 'Balanced Lunch (protein + carbs)', category: 'meal', isFixed: false, sortOrder: 6, reminderEnabled: false },
      { id: generateId(), routineType: 'suggested', timeLabel: minutesToTimeLabel(studyEndMin + 60), startTime: minutesToHHMM(studyEndMin + 60), title: 'Rest / power nap (20–30 min)', category: 'recovery', isFixed: false, sortOrder: 7, reminderEnabled: false },
      { id: generateId(), routineType: 'suggested', timeLabel: `${minutesToTimeLabel(studyEndMin + 120)}–${minutesToTimeLabel(gymStartMin - 80)}`, startTime: minutesToHHMM(studyEndMin + 120), endTime: minutesToHHMM(gymStartMin - 80), title: form.freeTimeNotes || 'Flexible study or personal work', category: 'personal', isFixed: false, sortOrder: 8, reminderEnabled: false },
      { id: generateId(), routineType: 'suggested', timeLabel: minutesToTimeLabel(gymStartMin - 65), startTime: minutesToHHMM(gymStartMin - 65), title: 'Pre-workout meal (digestible carbs + protein)', category: 'meal', isFixed: false, sortOrder: 9, reminderEnabled: false },
      { id: generateId(), routineType: 'suggested', timeLabel: `${minutesToTimeLabel(gymStartMin)}–${minutesToTimeLabel(gymEndMin)}`, startTime: form.gymStart, endTime: form.gymEnd, title: 'Gym training session', category: 'workout', isFixed: true, sortOrder: 10, reminderEnabled: false },
      { id: generateId(), routineType: 'suggested', timeLabel: minutesToTimeLabel(homeMin), startTime: minutesToHHMM(homeMin), title: 'Return home & freshen up', category: 'travel', isFixed: true, sortOrder: 11, reminderEnabled: false },
      { id: generateId(), routineType: 'suggested', timeLabel: minutesToTimeLabel(homeMin + 10), startTime: minutesToHHMM(homeMin + 10), title: 'Post-workout Dinner', category: 'meal', isFixed: false, sortOrder: 12, reminderEnabled: false },
      { id: generateId(), routineType: 'suggested', timeLabel: minutesToTimeLabel(bedMin - 30), startTime: minutesToHHMM(bedMin - 30), title: 'Relaxation & wind-down (dim screens)', category: 'recovery', isFixed: false, sortOrder: 13, reminderEnabled: false },
      { id: generateId(), routineType: 'suggested', timeLabel: minutesToTimeLabel(bedMin), startTime: form.targetBedtime, title: 'Suggested bedtime', category: 'sleep', isFixed: false, sortOrder: 14, reminderEnabled: false, notes: `Gradually shift from ${form.currentBedtime} by 15 min every 4–5 days.` }
    );

    setSuggestedRoutine(generated);
    setWizardOpen(false);
    pushToast('Suggested schedule generated', 'success', 'Your actual routine was NOT overwritten.');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Intelligent Lifestyle Scheduling"
        title="Daily Routine"
        subtitle="Built around your fixed 8:40 AM–2:00 PM Data Analysis classes and 7:20–9:10 PM gym. Suggested schedules never overwrite your actual routine without approval."
        actions={
          <Button onClick={() => setWizardOpen((v) => !v)}>
            <Wand2 className="h-4 w-4" /> Schedule Generator
          </Button>
        }
      />

      {/* 14-Input Intelligent Generator Wizard */}
      {wizardOpen && (
        <Card className="border-[var(--accent-secondary)]/40">
          <h2 className="font-display text-2xl font-bold uppercase mb-1 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[var(--accent-secondary)]" /> Personalized Schedule Questionnaire
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mb-4">
            We ask about every commitment first before proposing a suggested schedule. Your actual routine stays untouched until you approve.
          </p>
          <form onSubmit={handleGenerate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <div><label className="text-[var(--text-secondary)] uppercase text-[10px]">Wake-up time</label><Input type="time" value={form.wakeTime} onChange={(e) => setForm({ ...form, wakeTime: e.target.value })} className="mt-1" /></div>
            <div><label className="text-[var(--text-secondary)] uppercase text-[10px]">Study / Class start</label><Input type="time" value={form.studyStart} onChange={(e) => setForm({ ...form, studyStart: e.target.value })} className="mt-1" /></div>
            <div><label className="text-[var(--text-secondary)] uppercase text-[10px]">Study / Class end</label><Input type="time" value={form.studyEnd} onChange={(e) => setForm({ ...form, studyEnd: e.target.value })} className="mt-1" /></div>
            <div><label className="text-[var(--text-secondary)] uppercase text-[10px]">Gym start</label><Input type="time" value={form.gymStart} onChange={(e) => setForm({ ...form, gymStart: e.target.value })} className="mt-1" /></div>
            <div><label className="text-[var(--text-secondary)] uppercase text-[10px]">Gym end</label><Input type="time" value={form.gymEnd} onChange={(e) => setForm({ ...form, gymEnd: e.target.value })} className="mt-1" /></div>
            <div><label className="text-[var(--text-secondary)] uppercase text-[10px]">Travel duration (min)</label><Input type="number" value={form.travelDurationMin} onChange={(e) => setForm({ ...form, travelDurationMin: Number(e.target.value) || 0 })} className="mt-1" /></div>
            <div><label className="text-[var(--text-secondary)] uppercase text-[10px]">Current bedtime</label><Input type="time" value={form.currentBedtime} onChange={(e) => setForm({ ...form, currentBedtime: e.target.value })} className="mt-1" /></div>
            <div><label className="text-[var(--text-secondary)] uppercase text-[10px]">Target bedtime</label><Input type="time" value={form.targetBedtime} onChange={(e) => setForm({ ...form, targetBedtime: e.target.value })} className="mt-1" /></div>
            <div>
              <label className="text-[var(--text-secondary)] uppercase text-[10px]">Meal prep availability</label>
              <Select value={form.mealPrepAvailability} onChange={(e) => setForm({ ...form, mealPrepAvailability: e.target.value as 'low' | 'moderate' | 'high' })} className="mt-1">
                <option value="low">Low (quick portable)</option>
                <option value="moderate">Moderate</option>
                <option value="high">High (home cooked)</option>
              </Select>
            </div>
            <div><label className="text-[var(--text-secondary)] uppercase text-[10px]">Preferred meal count</label><Input type="number" min={2} max={6} value={form.preferredMealCount} onChange={(e) => setForm({ ...form, preferredMealCount: Number(e.target.value) || 4 })} className="mt-1" /></div>
            <div><label className="text-[var(--text-secondary)] uppercase text-[10px]">Work commitments</label><Input value={form.workCommitments} onChange={(e) => setForm({ ...form, workCommitments: e.target.value })} className="mt-1" /></div>
            <div><label className="text-[var(--text-secondary)] uppercase text-[10px]">Available free time</label><Input value={form.freeTimeNotes} onChange={(e) => setForm({ ...form, freeTimeNotes: e.target.value })} className="mt-1" /></div>
            <div><label className="text-[var(--text-secondary)] uppercase text-[10px]">Food preferences</label><Input value={form.foodPreferences} onChange={(e) => setForm({ ...form, foodPreferences: e.target.value })} className="mt-1" /></div>
            <div><label className="text-[var(--text-secondary)] uppercase text-[10px]">Budget</label><Input value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} className="mt-1" /></div>
            <div><label className="text-[var(--text-secondary)] uppercase text-[10px]">Weekend activities</label><Input value={form.weekendActivities} onChange={(e) => setForm({ ...form, weekendActivities: e.target.value })} className="mt-1" /></div>
            <div><label className="text-[var(--text-secondary)] uppercase text-[10px]">Health limitations</label><Input value={form.healthLimitations} onChange={(e) => setForm({ ...form, healthLimitations: e.target.value })} className="mt-1" /></div>
            <div><label className="text-[var(--text-secondary)] uppercase text-[10px]">Training experience</label><Input value={form.trainingExperience} onChange={(e) => setForm({ ...form, trainingExperience: e.target.value })} className="mt-1" /></div>
            <div><label className="text-[var(--text-secondary)] uppercase text-[10px]">Available equipment</label><Input value={form.equipment} onChange={(e) => setForm({ ...form, equipment: e.target.value })} className="mt-1" /></div>
            <div className="sm:col-span-2 lg:col-span-3 flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setWizardOpen(false)}>Cancel</Button>
              <Button type="submit">Generate Suggested Schedule</Button>
            </div>
          </form>
        </Card>
      )}

      {/* Side-by-side Actual vs Suggested */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="space-y-3">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <div>
              <Badge variant="lime">Active Routine</Badge>
              <h2 className="font-display text-2xl font-bold uppercase mt-1">Actual Daily Routine</h2>
            </div>
            <span className="text-xs font-mono text-[var(--text-secondary)]">
              {completedIds.filter((id) => state.actualRoutine.some((a) => a.id === id)).length}/{state.actualRoutine.length} done
            </span>
          </div>
          <div className="space-y-2">
            {state.actualRoutine.map((item) => {
              const done = completedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleRoutineCompletion(item.id, today)}
                  className={`w-full text-left flex items-start gap-3 rounded-xl p-3 border transition cursor-pointer ${
                    done
                      ? 'bg-[#2F6F4E]/8 border-[#2F6F4E]/30'
                      : 'bg-[var(--bg-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="h-5 w-5 text-[#2F6F4E] shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="h-5 w-5 text-[var(--text-secondary)] shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className={`text-sm font-semibold ${done ? 'line-through text-[var(--text-secondary)]' : 'text-[var(--text-primary)]'}`}>
                        {item.title}
                      </p>
                      <Badge variant={item.isFixed ? 'cyan' : 'neutral'}>{item.timeLabel}</Badge>
                    </div>
                    {item.notes && <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">{item.notes}</p>}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="space-y-3 border-[var(--accent-secondary)]/30">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
            <div>
              <Badge variant="cyan">Suggested Proposal</Badge>
              <h2 className="font-display text-2xl font-bold uppercase mt-1">Optimized Schedule</h2>
            </div>
            <Button size="sm" variant="cyan" onClick={() => setApproveOpen(true)}>
              <ShieldCheck className="h-4 w-4" /> Approve & Apply
            </Button>
          </div>
          <div className="space-y-2 max-h-[560px] overflow-y-auto pr-1">
            {state.suggestedRoutine.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-xl bg-[var(--bg-secondary)] p-3 border border-[var(--border-subtle)]"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)]">{item.title}</p>
                  <p className="text-[11px] text-[var(--text-secondary)] capitalize flex items-center gap-1.5 mt-0.5">
                    {item.category}
                    {item.reminderEnabled && <Bell className="h-3 w-3 text-[var(--accent-secondary)]" />}
                  </p>
                </div>
                <Badge variant={item.isFixed ? 'lime' : 'neutral'}>{item.timeLabel}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={approveOpen}
        title="Approve Suggested Routine?"
        description="This will replace your current Actual Daily Routine with the suggested schedule shown on the right. You can still regenerate or edit it anytime."
        confirmLabel="Approve & Apply"
        cancelLabel="Keep Actual"
        variant="primary"
        onConfirm={() => {
          approveSuggestedRoutine();
          setApproveOpen(false);
          pushToast('Routine updated with approval', 'success');
        }}
        onCancel={() => setApproveOpen(false)}
      />
    </div>
  );
}
