'use client';

import React, { useState } from 'react';
import { Images, Lock, Trash2, Upload } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { Badge, Button, Card, EmptyState, Input, PageHeader, Select } from '@/components/ui/primitives';
import type { PoseType } from '@/types';

const POSES: Array<{ value: PoseType; label: string }> = [
  { value: 'front_relaxed', label: 'Front Relaxed' },
  { value: 'side_relaxed', label: 'Side Relaxed' },
  { value: 'back_relaxed', label: 'Back Relaxed' },
  { value: 'front_double_bicep', label: 'Front Double Bicep' },
  { value: 'side_chest', label: 'Side Chest' },
  { value: 'back_double_bicep', label: 'Back Double Bicep' },
  { value: 'most_muscular', label: 'Most Muscular' },
  { value: 'abs_and_thigh', label: 'Abs & Thigh' },
];

export default function TransformationGalleryPage() {
  const { state, today, addPhoto, deletePhoto, supabaseEnabled, pushToast } = useApp();
  const [pose, setPose] = useState<PoseType>('front_relaxed');
  const [takenDate, setTakenDate] = useState(today);
  React.useEffect(() => {
    setTakenDate(today);
  }, [today]);
  const [weightKg, setWeightKg] = useState(String(state.profile.currentWeightKg));
  const [notes, setNotes] = useState('');
  const [compareA, setCompareA] = useState<string>('');
  const [compareB, setCompareB] = useState<string>('');

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      pushToast('Please choose an image smaller than 4 MB', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      addPhoto({
        takenDate,
        pose,
        dataUrl: reader.result as string,
        weightKg: Number(weightKg) || undefined,
        notes: notes || undefined,
      });
      setNotes('');
      pushToast('Private check-in photo saved', 'success');
    };
    reader.readAsDataURL(file);
  };

  const photoA = state.photos.find((p) => p.id === compareA);
  const photoB = state.photos.find((p) => p.id === compareB);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Private Progress Vault"
        title="Transformation Gallery"
        subtitle={
          supabaseEnabled
            ? 'Stored securely inside your private Supabase Storage bucket with row-level isolation.'
            : 'Stored privately in your browser’s local IndexedDB vault (never uploaded to any third party).'
        }
      />

      <Card className="space-y-3">
        <div className="flex items-center gap-2 text-xs text-[var(--accent-primary)] font-semibold">
          <Lock className="h-3.5 w-3.5" /> Private Check-In Upload
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          <Select value={pose} onChange={(e) => setPose(e.target.value as PoseType)}>
            {POSES.map((p) => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </Select>
          <Input type="date" value={takenDate} onChange={(e) => setTakenDate(e.target.value)} />
          <Input type="number" step="0.1" placeholder="Weight (kg)" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} />
          <Input placeholder="Lighting / note" value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
        <label className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] px-5 min-h-11 text-sm font-semibold cursor-pointer hover:opacity-92">
          <Upload className="h-4 w-4" /> Select Photo to Save Privately
          <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
        </label>
      </Card>

      {state.photos.length >= 2 && (
        <Card className="space-y-3">
          <h2 className="font-display text-xl font-bold uppercase">Side-by-Side Comparison</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <Select value={compareA} onChange={(e) => setCompareA(e.target.value)}>
              <option value="">Select Before Photo...</option>
              {state.photos.map((p) => (
                <option key={p.id} value={p.id}>{p.takenDate} · {p.pose.replaceAll('_', ' ')}</option>
              ))}
            </Select>
            <Select value={compareB} onChange={(e) => setCompareB(e.target.value)}>
              <option value="">Select After Photo...</option>
              {state.photos.map((p) => (
                <option key={p.id} value={p.id}>{p.takenDate} · {p.pose.replaceAll('_', ' ')}</option>
              ))}
            </Select>
          </div>
          {photoA && photoB && (
            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              {[photoA, photoB].map((p, idx) => (
                <div key={p.id} className="rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
                  {p.dataUrl && <img src={p.dataUrl} alt={p.pose} className="w-full h-80 object-cover" />}
                  <div className="p-2.5 flex justify-between text-xs">
                    <span className="font-semibold">{idx === 0 ? 'Before' : 'After'} · {p.takenDate}</span>
                    <span className="text-[var(--accent-primary)]">{p.weightKg ? `${p.weightKg} kg` : ''}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {state.photos.length === 0 ? (
        <EmptyState icon={<Images className="h-6 w-6" />} title="No Check-In Photos Yet" description="Capture consistent morning lighting photos every 2–4 weeks to visually track your road from 56 kg to stage-ready 2028." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.photos.map((p) => (
            <Card key={p.id} className="p-3 space-y-2.5">
              {p.dataUrl && (
                <img src={p.dataUrl} alt={p.pose} className="w-full h-64 object-cover rounded-xl bg-[var(--bg-secondary)]" />
              )}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Badge variant="lime">{p.pose.replaceAll('_', ' ')}</Badge>
                  <p className="text-xs font-semibold mt-1">
                    {p.takenDate} {p.weightKg ? `· ${p.weightKg} kg` : ''}
                  </p>
                  {p.notes && <p className="text-[11px] text-[var(--text-secondary)]">{p.notes}</p>}
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-[#8F1D2C]" onClick={() => deletePhoto(p.id)} aria-label="Delete photo">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
