'use client';

import React, { useMemo, useState } from 'react';
import { Camera, CheckCircle2, Dumbbell, Search, ShieldAlert, Trophy, X } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { Badge, Button, Card, Input, PageHeader, Select, Textarea } from '@/components/ui/primitives';
import { MuscleAnatomySvg } from '@/components/ui/muscle-anatomy-svg';
import { ALL_MUSCLE_GROUPS } from '@/data/exercises';
import { computePersonalRecords } from '@/lib/calculations';
import type { Exercise, MuscleGroup } from '@/types';

export default function ExerciseLibraryPage() {
  const { state, allExercises, exerciseMap, saveExerciseNote, pushToast } = useApp();
  const [query, setQuery] = useState('');
  const [muscleFilter, setMuscleFilter] = useState<MuscleGroup | 'All'>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('All');
  const [mechanicsFilter, setMechanicsFilter] = useState<string>('All');
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [machineIdDraft, setMachineIdDraft] = useState('');
  const [lang, setLang] = useState<'en' | 'hinglish'>(state.profile.language);

  // Gym machine photo identifier state
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [photoHint, setPhotoHint] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [identifying, setIdentifying] = useState(false);
  const [identifyResult, setIdentifyResult] = useState<{
    mode: string;
    machineName: string;
    confidence: number;
    setupTip: string;
    matches: Array<{ id: string; name: string; equipment: string }>;
  } | null>(null);

  const prsMap = useMemo(() => {
    const list = computePersonalRecords(state.sessions, exerciseMap, state.profile.currentWeightKg);
    return new Map(list.map((p) => [p.exerciseId, p]));
  }, [state.sessions, exerciseMap, state.profile.currentWeightKg]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allExercises.filter((ex) => {
      if (muscleFilter !== 'All' && !ex.primaryMuscles.includes(muscleFilter) && !ex.secondaryMuscles.includes(muscleFilter)) {
        return false;
      }
      if (difficultyFilter !== 'All' && ex.difficulty !== difficultyFilter) return false;
      if (mechanicsFilter !== 'All' && ex.mechanics !== mechanicsFilter) return false;
      if (!q) return true;
      return (
        ex.name.toLowerCase().includes(q) ||
        ex.altNames.some((a) => a.toLowerCase().includes(q)) ||
        ex.equipment.toLowerCase().includes(q) ||
        ex.primaryMuscles.some((m) => m.toLowerCase().includes(q))
      );
    });
  }, [allExercises, query, muscleFilter, difficultyFilter, mechanicsFilter]);

  const openDetail = (ex: Exercise) => {
    setSelectedExercise(ex);
    const saved = state.exerciseNotes[ex.id];
    setNoteDraft(saved?.note || '');
    setMachineIdDraft(saved?.preferredMachineId || '');
  };

  const handleIdentify = async () => {
    if (!photoFile) {
      pushToast('Upload a machine photo first', 'warning');
      return;
    }
    setIdentifying(true);
    try {
      const fd = new FormData();
      fd.append('image', photoFile);
      fd.append('hint', photoHint);
      const res = await fetch('/api/identify-machine', { method: 'POST', body: fd });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) throw new Error('Static fallback');
      const data = await res.json();
      setIdentifyResult(data);
    } catch {
      const hint = photoHint.trim().toLowerCase();
      const matches = allExercises
        .filter(
          (ex) =>
            hint &&
            (ex.name.toLowerCase().includes(hint) ||
              ex.equipment.toLowerCase().includes(hint) ||
              ex.primaryMuscles.some((m) => m.toLowerCase().includes(hint)))
        )
        .slice(0, 6);
      setIdentifyResult({
        mode: 'manual-assist',
        machineName: hint ? `Matches for "${photoHint}"` : 'Select closest machine below',
        confidence: 0,
        setupTip:
          'Static hosting mode uses manual keyword confirmation. Pick the matching exercise below to inspect setup & safety cues.',
        matches: (matches.length > 0 ? matches : allExercises.slice(0, 6)).map((m) => ({
          id: m.id,
          name: m.name,
          equipment: m.equipment,
        })),
      });
    } finally {
      setIdentifying(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`${allExercises.length} Verified Exercises & Variations`}
        title="Exercise Encyclopedia"
        subtitle="Search by muscle, equipment, or interactive anatomy map. Toggle Hindi/Hinglish form cues anytime."
        actions={
          <>
            <div className="inline-flex rounded-xl border border-[var(--border-strong)] p-0.5 bg-[var(--bg-secondary)]">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  lang === 'en' ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang('hinglish')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  lang === 'hinglish' ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                Hinglish
              </button>
            </div>
            <Button variant="secondary" onClick={() => setPhotoModalOpen(true)}>
              <Camera className="h-4 w-4 text-[var(--accent-secondary)]" /> Identify Machine
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Interactive Muscle Map Navigation */}
        <Card className="xl:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold uppercase tracking-wide">Anatomy Map</h2>
            {muscleFilter !== 'All' && (
              <button
                type="button"
                onClick={() => setMuscleFilter('All')}
                className="text-xs font-semibold text-[var(--accent-secondary)] hover:underline cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
          <MuscleAnatomySvg
            selectedMuscle={muscleFilter}
            onSelectMuscle={(m) => setMuscleFilter((cur) => (cur === m ? 'All' : m))}
          />
        </Card>

        {/* Search + Filter + Exercise Grid */}
        <div className="xl:col-span-8 space-y-4">
          <Card className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5">
            <div className="relative sm:col-span-2 lg:col-span-4">
              <Search className="h-4 w-4 absolute left-3 top-3.5 text-[var(--text-secondary)]" />
              <Input
                placeholder="Search exercise, muscle, equipment..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select
              value={muscleFilter}
              onChange={(e) => setMuscleFilter(e.target.value as MuscleGroup | 'All')}
              aria-label="Filter by muscle group"
              className="lg:col-span-3"
            >
              <option value="All">All Muscles</option>
              {ALL_MUSCLE_GROUPS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </Select>
            <Select
              value={mechanicsFilter}
              onChange={(e) => setMechanicsFilter(e.target.value)}
              aria-label="Filter by mechanics"
              className="lg:col-span-2 min-w-[116px]"
            >
              <option value="All">All Types</option>
              <option value="Compound">Compound</option>
              <option value="Isolation">Isolation</option>
            </Select>
            <Select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              aria-label="Filter by difficulty"
              className="lg:col-span-3 min-w-[116px]"
            >
              <option value="All">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </Select>
          </Card>

          <p className="text-xs text-[var(--text-secondary)]">
            Showing <strong className="text-[var(--text-primary)]">{filtered.length}</strong> of {allExercises.length} exercises
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filtered.map((ex) => {
              const pr = prsMap.get(ex.id);
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => openDetail(ex)}
                  className="text-left rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4 hover:border-[var(--accent-primary)]/45 transition cursor-pointer flex flex-col justify-between gap-2.5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-xl font-bold uppercase leading-tight text-[var(--text-primary)]">
                        {ex.name}
                      </h3>
                      <Badge variant={ex.mechanics === 'Compound' ? 'lime' : 'cyan'}>{ex.mechanics}</Badge>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      {ex.primaryMuscles.join(', ')} · {ex.equipment}
                    </p>
                    {lang === 'hinglish' && (
                      <p className="text-xs text-[var(--accent-secondary)] mt-1.5 line-clamp-2">
                        {ex.hinglishSummary}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)] pt-2 border-t border-[var(--border-subtle)]">
                    <span>
                      {ex.recommendedSets} × {ex.recommendedRepRange} · Rest {ex.restSeconds}s
                    </span>
                    {pr ? (
                      <span className="text-[var(--accent-primary)] font-semibold inline-flex items-center gap-1">
                        <Trophy className="h-3 w-3" /> {pr.bestWeightKg} kg
                      </span>
                    ) : (
                      <span>{ex.difficulty}</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Exercise Detail Modal */}
      {selectedExercise && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1115]/50 backdrop-blur-xs p-4">
          <div className="max-w-2xl w-full max-h-[90vh] overflow-y-auto rounded-2xl bg-[var(--bg-card)] border border-[var(--border-strong)] p-5 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap gap-1.5 mb-1.5">
                  <Badge variant="lime">{selectedExercise.mechanics}</Badge>
                  <Badge variant="cyan">{selectedExercise.difficulty}</Badge>
                  <Badge variant="neutral">{selectedExercise.equipment}</Badge>
                </div>
                <h2 className="font-display text-3xl font-extrabold uppercase">{selectedExercise.name}</h2>
                {selectedExercise.altNames.length > 0 && (
                  <p className="text-xs text-[var(--text-secondary)]">
                    Also known as: {selectedExercise.altNames.join(', ')}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedExercise(null)}
                aria-label="Close detail"
                className="h-9 w-9 rounded-xl border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-xl bg-[var(--accent-secondary)]/10 border border-[var(--accent-secondary)]/25 p-3.5 text-sm">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-secondary)] mb-1">
                Hindi / Hinglish Coaching Cue
              </p>
              <p className="text-[var(--text-primary)]">{selectedExercise.hinglishSummary}</p>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-[var(--bg-secondary)] p-3">
                <p className="font-semibold text-[var(--text-primary)] mb-1">Primary Muscles</p>
                <p className="text-[var(--accent-primary)]">{selectedExercise.primaryMuscles.join(', ')}</p>
              </div>
              <div className="rounded-xl bg-[var(--bg-secondary)] p-3">
                <p className="font-semibold text-[var(--text-primary)] mb-1">Secondary Muscles</p>
                <p className="text-[var(--text-secondary)]">
                  {selectedExercise.secondaryMuscles.length > 0
                    ? selectedExercise.secondaryMuscles.join(', ')
                    : 'Minimal / isolated'}
                </p>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <p><strong>Setup:</strong> <span className="text-[var(--text-secondary)]">{selectedExercise.setupInstructions}</span></p>
              <div>
                <p className="font-semibold mb-1">Step-by-Step Execution:</p>
                <ol className="list-decimal list-inside space-y-1 text-xs text-[var(--text-secondary)]">
                  {selectedExercise.executionSteps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
              </div>
              <div className="grid sm:grid-cols-2 gap-2 text-xs pt-2">
                <p><strong>Body Position:</strong> <span className="text-[var(--text-secondary)]">{selectedExercise.bodyPositioning}</span></p>
                <p><strong>Grip:</strong> <span className="text-[var(--text-secondary)]">{selectedExercise.gripPositioning}</span></p>
                <p><strong>Breathing:</strong> <span className="text-[var(--text-secondary)]">{selectedExercise.breathingTechnique}</span></p>
                <p><strong>ROM:</strong> <span className="text-[var(--text-secondary)]">{selectedExercise.rangeOfMotion}</span></p>
                <p><strong>Tempo:</strong> <span className="text-[var(--text-secondary)]">{selectedExercise.tempoControl}</span></p>
                <p><strong>Target:</strong> <span className="text-[var(--text-secondary)]">{selectedExercise.recommendedSets} sets × {selectedExercise.recommendedRepRange} · Rest {selectedExercise.restSeconds}s</span></p>
              </div>
              <div className="rounded-xl bg-[#8F1D2C]/8 border border-[#8F1D2C]/25 p-3 text-xs space-y-1">
                <p className="font-bold text-[#8F1D2C] flex items-center gap-1.5">
                  <ShieldAlert className="h-3.5 w-3.5" /> Common Mistakes & Safety
                </p>
                <p className="text-[var(--text-secondary)]"><strong>Avoid:</strong> {selectedExercise.commonMistakes.join(' · ')}</p>
                <p className="text-[var(--text-secondary)]"><strong>Safety:</strong> {selectedExercise.safetyConsiderations.join(' ')}</p>
              </div>
            </div>

            {/* Personal Note */}
            <div className="border-t border-[var(--border-subtle)] pt-4 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                Personal Exercise Notes & Preferred Machine
              </p>
              <Input
                placeholder="Preferred seat pin / cable height / machine label..."
                value={machineIdDraft}
                onChange={(e) => setMachineIdDraft(e.target.value)}
              />
              <Textarea
                rows={2}
                placeholder="Your cues, grip preference, or joint feedback..."
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
              />
              <div className="flex justify-end gap-2">
                <Button variant="secondary" size="sm" onClick={() => setSelectedExercise(null)}>
                  Close
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    saveExerciseNote(selectedExercise.id, noteDraft, machineIdDraft);
                    pushToast('Exercise note saved', 'success');
                  }}
                >
                  Save Note
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Machine Identifier Modal */}
      {photoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1115]/50 backdrop-blur-xs p-4">
          <Card className="max-w-lg w-full space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-extrabold uppercase flex items-center gap-2">
                <Camera className="h-5 w-5 text-[var(--accent-secondary)]" /> Identify Gym Machine
              </h2>
              <button
                type="button"
                onClick={() => setPhotoModalOpen(false)}
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Upload a photo of any unfamiliar commercial gym machine. AI recognition always displays confidence and asks you to confirm before saving.
            </p>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0] || null;
                setPhotoFile(file);
                setIdentifyResult(null);
                if (file) setPhotoPreview(URL.createObjectURL(file));
              }}
              className="text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--bg-elevated)] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[var(--text-primary)] cursor-pointer"
            />
            {photoPreview && (
              <img src={photoPreview} alt="Machine preview" className="w-full h-44 object-cover rounded-xl border border-[var(--border-subtle)]" />
            )}
            <Input
              placeholder="Optional clue (e.g. 'chest', 'leg curl', 'cable')..."
              value={photoHint}
              onChange={(e) => setPhotoHint(e.target.value)}
            />
            <Button onClick={handleIdentify} disabled={identifying || !photoFile} className="w-full">
              {identifying ? 'Analyzing...' : 'Analyze Machine Photo'}
            </Button>

            {identifyResult && (
              <div className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-strong)] p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-[var(--text-primary)]">{identifyResult.machineName}</span>
                  <Badge variant={identifyResult.confidence >= 0.6 ? 'lime' : 'warning'}>
                    {identifyResult.confidence > 0 ? `${Math.round(identifyResult.confidence * 100)}% conf` : 'Manual confirm'}
                  </Badge>
                </div>
                <p className="text-[var(--text-secondary)]">{identifyResult.setupTip}</p>
                <div className="space-y-1.5 pt-1">
                  {identifyResult.matches.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        const found = exerciseMap.get(m.id);
                        setPhotoModalOpen(false);
                        if (found) openDetail(found);
                      }}
                      className="w-full flex items-center justify-between rounded-lg bg-[var(--bg-card)] px-3 py-2 border border-[var(--border-subtle)] hover:border-[var(--accent-primary)] cursor-pointer"
                    >
                      <span className="font-medium flex items-center gap-1.5">
                        <Dumbbell className="h-3.5 w-3.5 text-[var(--accent-primary)]" /> {m.name}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[var(--accent-secondary)]">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Confirm
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
