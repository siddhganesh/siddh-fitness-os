'use client';

import React from 'react';
import { CheckCircle2, Circle, Trophy } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { Badge, Card, PageHeader, StatCard, Textarea } from '@/components/ui/primitives';

export default function CompetitionPrepPage() {
  const { state, updateCompetition } = useApp();
  const { competition, profile } = state;

  const progressTo68 = Math.min(100, Math.max(0, Math.round(((profile.currentWeightKg - 56) / (68 - 56)) * 100)));
  const posesChecked = Object.values(competition.mandatoryPosesDone).filter(Boolean).length;
  const totalPoses = Object.keys(competition.mandatoryPosesDone).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Long-Term Athletic Vision"
        title={`Natural Bodybuilding ${competition.targetYear}`}
        subtitle={`${competition.division} · ${competition.targetFederation}`}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Current Weight" value={`${profile.currentWeightKg} kg`} accent="lime" />
        <StatCard label="Target 1 / Target 2" value={`${profile.targetWeight1Kg} / ${profile.targetWeight2Kg} kg`} accent="cyan" />
        <StatCard label="Mass Build Progress" value={`${progressTo68}%`} subvalue="56 kg → 68 kg milestone" />
        <StatCard label="Poses Practiced" value={`${posesChecked}/${totalPoses}`} subvalue="Mandatory checklist" icon={<Trophy className="h-4 w-4 text-[var(--accent-primary)]" />} />
      </div>

      {/* Phase Roadmap */}
      <Card className="space-y-4">
        <h2 className="font-display text-2xl font-bold uppercase">Multi-Year Roadmap</h2>
        <div className="space-y-3">
          {competition.phases.map((phase) => (
            <div
              key={phase.id}
              className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                phase.status === 'active'
                  ? 'bg-[var(--accent-primary)]/8 border-[var(--accent-primary)]/35'
                  : 'bg-[var(--bg-secondary)] border-[var(--border-subtle)]'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-xl font-bold uppercase">{phase.name}</h3>
                  <Badge variant={phase.status === 'active' ? 'lime' : phase.status === 'completed' ? 'success' : 'neutral'}>
                    {phase.status}
                  </Badge>
                </div>
                <p className="text-xs text-[var(--text-secondary)] mt-1">{phase.strategy}</p>
                <p className="text-[11px] font-mono text-[var(--accent-secondary)] mt-1">
                  {phase.startDate} → {phase.endDate}
                </p>
              </div>
              <div className="text-left sm:text-right shrink-0">
                <p className="text-[10px] uppercase text-[var(--text-secondary)]">Phase Target</p>
                <p className="font-display text-2xl font-bold text-[var(--accent-primary)] tabular-nums">
                  {phase.targetWeightKg} kg
                </p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Mandatory Poses Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="space-y-3">
          <h2 className="font-display text-2xl font-bold uppercase">Mandatory Poses Checklist</h2>
          <div className="space-y-2">
            {Object.entries(competition.mandatoryPosesDone).map(([pose, done]) => (
              <button
                key={pose}
                type="button"
                onClick={() =>
                  updateCompetition({
                    mandatoryPosesDone: { ...competition.mandatoryPosesDone, [pose]: !done },
                  })
                }
                className="w-full flex items-center justify-between rounded-xl bg-[var(--bg-secondary)] px-3.5 py-2.5 border border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/40 cursor-pointer"
              >
                <span className={`text-sm font-medium ${done ? 'text-[var(--accent-primary)]' : 'text-[var(--text-primary)]'}`}>
                  {pose}
                </span>
                {done ? (
                  <CheckCircle2 className="h-5 w-5 text-[#2F6F4E]" />
                ) : (
                  <Circle className="h-5 w-5 text-[var(--text-secondary)]" />
                )}
              </button>
            ))}
          </div>
        </Card>

        <Card className="space-y-3">
          <h2 className="font-display text-2xl font-bold uppercase">Stage Prep Notes</h2>
          <Textarea
            rows={8}
            value={competition.notes}
            onChange={(e) => updateCompetition({ notes: e.target.value })}
            placeholder="Weak-point symmetry notes, federation rulebook links, posing music, coach contacts..."
          />
          <p className="text-[11px] text-[var(--text-secondary)]">
            100% drug-free, health-first natural bodybuilding preparation. Prioritize sleep, digestion, joint longevity, and slow lean weight gain first.
          </p>
        </Card>
      </div>
    </div>
  );
}
