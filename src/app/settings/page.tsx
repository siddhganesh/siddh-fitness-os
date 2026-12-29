'use client';

import React, { useEffect, useState } from 'react';
import { Database, Download, Moon, RotateCcw, Sun, Upload } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { Badge, Button, Card, PageHeader, Select } from '@/components/ui/primitives';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import type { AppState } from '@/types';

export default function SettingsPage() {
  const {
    state,
    theme,
    setTheme,
    supabaseEnabled,
    updateProfile,
    importFullState,
    resetAllLocalData,
    pushToast,
  } = useApp();

  const [status, setStatus] = useState<{ aiConfigured: boolean; visionConfigured: boolean } | null>(null);
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    fetch('/api/status')
      .then((r) => {
        if (!r.ok || !(r.headers.get('content-type') || '').includes('application/json')) return null;
        return r.json();
      })
      .then((d) => {
        if (d) setStatus({ aiConfigured: Boolean(d.aiConfigured), visionConfigured: Boolean(d.visionConfigured) });
      })
      .catch(() => undefined);
  }, []);

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `siddh-fitness-os-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Full JSON backup downloaded', 'success');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppState;
        if (!parsed.profile || !Array.isArray(parsed.plans)) {
          throw new Error('Invalid backup structure');
        }
        importFullState(parsed);
        pushToast('Backup restored successfully', 'success');
      } catch {
        pushToast('Invalid backup JSON file', 'error');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        eyebrow="System Preferences"
        title="Settings"
        subtitle="Appearance, language, backend connection status, and private JSON backup/restore."
      />

      <Card className="space-y-4">
        <h2 className="font-display text-xl font-bold uppercase">Appearance & Language</h2>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">Color Theme</p>
            <p className="text-xs text-[var(--text-secondary)]">Switch between athletic dark mode and clean light mode.</p>
          </div>
          <div className="flex gap-2">
            <Button variant={theme === 'dark' ? 'primary' : 'secondary'} size="sm" onClick={() => setTheme('dark')}>
              <Moon className="h-3.5 w-3.5" /> Dark
            </Button>
            <Button variant={theme === 'light' ? 'primary' : 'secondary'} size="sm" onClick={() => setTheme('light')}>
              <Sun className="h-3.5 w-3.5" /> Light
            </Button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[var(--border-subtle)]">
          <div>
            <p className="text-sm font-semibold">Exercise Explanation Language</p>
            <p className="text-xs text-[var(--text-secondary)]">Show optional Hindi/Hinglish form cues throughout workouts & library.</p>
          </div>
          <Select
            value={state.profile.language}
            onChange={(e) => {
              updateProfile({ language: e.target.value as 'en' | 'hinglish' });
              pushToast('Language preference saved', 'success');
            }}
            className="sm:w-48"
          >
            <option value="en">English</option>
            <option value="hinglish">English + Hinglish</option>
          </Select>
        </div>
      </Card>

      <Card className="space-y-3">
        <h2 className="font-display text-xl font-bold uppercase flex items-center gap-2">
          <Database className="h-5 w-5 text-[var(--accent-secondary)]" /> Backend & AI Status
        </h2>
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span>Database Persistence</span>
            <Badge variant={supabaseEnabled ? 'success' : 'cyan'}>
              {supabaseEnabled ? 'Supabase Connected' : 'Local IndexedDB Mode'}
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span>AI Coach Engine</span>
            <Badge variant={status?.aiConfigured ? 'lime' : 'neutral'}>
              {status?.aiConfigured ? 'Live LLM Key Active' : 'Built-in Local Coach'}
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span>Gym Machine Photo Vision</span>
            <Badge variant={status?.visionConfigured ? 'lime' : 'neutral'}>
              {status?.visionConfigured ? 'Gemini Vision Active' : 'Manual Confirm Assist'}
            </Badge>
          </div>
        </div>
        <p className="text-[11px] text-[var(--text-secondary)]">
          Configure keys safely inside `.env.local` (never exposed to browser code). See README.md for Supabase SQL migration and Auth setup steps.
        </p>
      </Card>

      <Card className="space-y-4">
        <h2 className="font-display text-xl font-bold uppercase">Private Data Backup</h2>
        <div className="flex flex-wrap gap-2.5">
          <Button variant="secondary" onClick={exportBackup}>
            <Download className="h-4 w-4" /> Export JSON Backup
          </Button>
          <label className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-sm font-semibold cursor-pointer hover:border-[var(--accent-primary)]">
            <Upload className="h-4 w-4" /> Import Backup
            <input type="file" accept="application/json" onChange={handleImport} className="hidden" />
          </label>
          <Button variant="danger" onClick={() => setResetOpen(true)}>
            <RotateCcw className="h-4 w-4" /> Reset Local Data
          </Button>
        </div>
      </Card>

      <ConfirmDialog
        open={resetOpen}
        title="Reset All Local Data?"
        description="This permanently clears all logged workouts, meals, measurements, sleep, photos, and diary entries stored in this browser, restoring Siddh’s clean starter profile."
        confirmLabel="Reset Everything"
        onConfirm={() => {
          resetAllLocalData();
          setResetOpen(false);
          pushToast('Local data reset to defaults', 'warning');
        }}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  );
}
