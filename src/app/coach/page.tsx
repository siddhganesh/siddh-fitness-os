'use client';

import React, { useState } from 'react';
import { Send, Sparkles, Trash2 } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { Badge, Button, Card, Input, PageHeader } from '@/components/ui/primitives';
import { generateId } from '@/lib/utils';
import { buildLocalCoachReply } from '@/lib/local-coach';

const QUICK_PROMPTS = [
  'How should I structure vegetarian meals around my classes & 7:20 PM gym?',
  'When should I add weight using progressive overload?',
  'Help me shift my bedtime from 1:00 AM to 11:30 PM',
  'Give me a 2028 natural bodybuilding roadmap from 56 kg',
];

export default function AICoachPage() {
  const { state, today, appendCoachMessage, clearCoachMessages, pushToast } = useApp();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const askCoach = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;
    setInput('');

    appendCoachMessage({
      id: generateId(),
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
      source: 'local-engine',
    });

    const todayMeals = state.mealLogs.filter((m) => m.logDate === today);
    const todayCalories = todayMeals.reduce((s, m) => s + m.calories, 0);
    const todayProtein = todayMeals.reduce((s, m) => s + m.proteinG, 0);
    const todayWaterMl = state.waterLogs.filter((w) => w.logDate === today).reduce((s, w) => s + w.amountMl, 0);

    const coachCtx = {
      name: state.profile.name,
      currentWeightKg: state.profile.currentWeightKg,
      targetWeight1Kg: state.profile.targetWeight1Kg,
      targetWeight2Kg: state.profile.targetWeight2Kg,
      dailyCalorieTarget: state.profile.dailyCalorieTarget,
      dailyProteinTargetG: state.profile.dailyProteinTargetG,
      recentSessionsCount: state.sessions.filter((s) => s.status === 'completed').length,
      todayCalories,
      todayProtein,
      todayWaterMl,
      lastSleepHours: state.sleepLogs[0]?.durationHours ?? null,
      language: state.profile.language,
    };

    setLoading(true);
    try {
      const res = await fetch('/api/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: trimmed, context: coachCtx }),
      });
      if (!res.ok) throw new Error('Static mode fallback');
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) throw new Error('Static mode fallback');
      const data = await res.json();
      appendCoachMessage({
        id: generateId(),
        role: 'assistant',
        content: data.reply,
        createdAt: new Date().toISOString(),
        source: data.source || 'local-engine',
      });
    } catch {
      appendCoachMessage({
        id: generateId(),
        role: 'assistant',
        content: buildLocalCoachReply(trimmed, coachCtx),
        createdAt: new Date().toISOString(),
        source: 'local-engine',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5 flex flex-col max-w-4xl">
      <PageHeader
        eyebrow="Context-Aware Bodybuilding Assistant"
        title="AI Coach"
        subtitle="Uses your real weight, nutrition, water, sleep, and training logs. Powered server-side by Gemini/OpenAI when configured, or the built-in evidence-based coach engine."
        actions={
          state.coachMessages.length > 0 && (
            <Button variant="ghost" size="sm" onClick={clearCoachMessages}>
              <Trash2 className="h-3.5 w-3.5" /> Clear
            </Button>
          )
        }
      />

      <div className="flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => void askCoach(q)}
            className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-primary)]/50 transition cursor-pointer text-left"
          >
            {q}
          </button>
        ))}
      </div>

      <Card className="min-h-[340px] max-h-[55vh] overflow-y-auto space-y-4">
        {state.coachMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center py-14 text-center">
            <Sparkles className="h-8 w-8 text-[var(--accent-primary)] mb-2" />
            <p className="font-display text-xl font-bold uppercase">Ready to Coach, {state.profile.name}</p>
            <p className="text-xs text-[var(--text-secondary)] max-w-md mt-1">
              Ask about vegetarian lean bulk swaps, progressive overload, assisted vs independent reps, sleep improvement, or 2028 stage prep.
            </p>
          </div>
        ) : (
          state.coachMessages.map((m) => (
            <div
              key={m.id}
              className={`rounded-2xl p-3.5 text-sm whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'ml-auto max-w-[85%] bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] font-medium'
                  : 'mr-auto max-w-[92%] bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)]'
              }`}
            >
              {m.role === 'assistant' && (
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Badge variant="cyan">{m.source === 'local-engine' ? 'Coach Engine' : m.source}</Badge>
                </div>
              )}
              {m.content}
            </div>
          ))
        )}
        {loading && <p className="text-xs text-[var(--text-secondary)] animate-pulse">Analyzing your logs…</p>}
      </Card>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void askCoach(input);
        }}
        className="flex gap-2"
      >
        <Input
          placeholder="Ask your coach anything about training, diet, recovery, or 2028 prep..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
        />
        <Button type="submit" disabled={loading || !input.trim()}>
          <Send className="h-4 w-4" /> Send
        </Button>
      </form>
    </div>
  );
}
