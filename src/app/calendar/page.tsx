'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Dumbbell, NotebookPen, Scale } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { Badge, Button, Card, PageHeader } from '@/components/ui/primitives';

export default function CalendarPage() {
  const { state, nowMs } = useApp();
  const [cursor, setCursor] = useState(() => new Date(2026, 11, 1));

  useEffect(() => {
    if (nowMs > 0) setCursor(new Date(nowMs));
  }, [nowMs]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDay = new Date(year, month, 1).getDay(); // 0=Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const eventsByDate = useMemo(() => {
    const map = new Map<string, { workouts: number; weight?: number; diary: number }>();
    const touch = (date: string) => {
      if (!map.has(date)) map.set(date, { workouts: 0, diary: 0 });
      return map.get(date)!;
    };
    for (const s of state.sessions) {
      if (s.status !== 'completed') continue;
      touch(s.startedAt.slice(0, 10)).workouts += 1;
    }
    for (const m of state.measurements) {
      if (m.weightKg) touch(m.measuredDate).weight = m.weightKg;
    }
    for (const d of state.diaryEntries) {
      touch(d.entryDate).diary += 1;
    }
    return map;
  }, [state.sessions, state.measurements, state.diaryEntries]);

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Unified Training Timeline"
        title="Calendar"
        subtitle="Workouts, weigh-ins, and diary reflections overlaid on a single monthly grid."
        actions={
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="icon" onClick={() => setCursor(new Date(year, month - 1, 1))} aria-label="Previous month">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="font-display text-xl font-bold uppercase min-w-[140px] text-center">
              {cursor.toLocaleString('en-IN', { month: 'long', year: 'numeric' })}
            </span>
            <Button variant="secondary" size="icon" onClick={() => setCursor(new Date(year, month + 1, 1))} aria-label="Next month">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        }
      />

      <Card className="p-3 sm:p-5">
        <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold uppercase text-[var(--text-secondary)] mb-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {cells.map((day, idx) => {
            if (!day) return <div key={`empty-${idx}`} className="h-20 rounded-xl bg-[var(--bg-secondary)]/30" />;
            const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const ev = eventsByDate.get(iso);
            const isSunday = idx % 7 === 0;
            return (
              <div
                key={iso}
                className={`min-h-[82px] rounded-xl border p-1.5 flex flex-col justify-between ${
                  ev?.workouts
                    ? 'bg-[var(--accent-primary)]/10 border-[var(--accent-primary)]/35'
                    : 'bg-[var(--bg-secondary)] border-[var(--border-subtle)]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono font-bold">{day}</span>
                  {isSunday && <span className="text-[9px] uppercase text-[var(--accent-secondary)]">Rest</span>}
                </div>
                <div className="space-y-1">
                  {ev?.workouts ? (
                    <Badge variant="lime" className="text-[9px] px-1.5 py-0 w-full justify-center">
                      <Dumbbell className="h-2.5 w-2.5" /> {ev.workouts}
                    </Badge>
                  ) : null}
                  {ev?.weight ? (
                    <Badge variant="cyan" className="text-[9px] px-1.5 py-0 w-full justify-center">
                      <Scale className="h-2.5 w-2.5" /> {ev.weight}
                    </Badge>
                  ) : null}
                  {ev?.diary ? (
                    <Badge variant="neutral" className="text-[9px] px-1.5 py-0 w-full justify-center">
                      <NotebookPen className="h-2.5 w-2.5" /> {ev.diary}
                    </Badge>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
