'use client';

import React, { useMemo, useState } from 'react';
import { NotebookPen, Plus, Search, Trash2 } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { Badge, Button, Card, EmptyState, Input, PageHeader, Select, Textarea } from '@/components/ui/primitives';

export default function FitnessDiaryPage() {
  const { state, today, addDiaryEntry, deleteDiaryEntry, pushToast } = useApp();
  const [entryDate, setEntryDate] = useState(today);
  React.useEffect(() => {
    setEntryDate(today);
  }, [today]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState('Focused');
  const [energy, setEnergy] = useState(4);
  const [hunger, setHunger] = useState(3);
  const [digestion, setDigestion] = useState(4);
  const [tagsText, setTagsText] = useState('');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return state.diaryEntries;
    return state.diaryEntries.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.content.toLowerCase().includes(q) ||
        d.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [state.diaryEntries, search]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    addDiaryEntry({
      entryDate,
      title: title.trim(),
      content: content.trim(),
      mood,
      energy,
      hunger,
      digestion,
      tags: tagsText.split(',').map((t) => t.trim()).filter(Boolean),
    });
    setTitle('');
    setContent('');
    setTagsText('');
    pushToast('Diary entry saved', 'success');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Mindset & Training Journal"
        title="Fitness Diary"
        subtitle="Log reflections, appetite, digestion, study stress, pump notes, and wins on the road to 2028."
      />

      <Card>
        <form onSubmit={handleSave} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <Input type="date" value={entryDate} onChange={(e) => setEntryDate(e.target.value)} />
            <Input placeholder="Entry title..." value={title} onChange={(e) => setTitle(e.target.value)} required className="sm:col-span-2" />
          </div>
          <Textarea rows={4} placeholder="How did training, food, sleep, and study feel today?" value={content} onChange={(e) => setContent(e.target.value)} required />
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
            <Select value={mood} onChange={(e) => setMood(e.target.value)}>
              <option>Focused</option>
              <option>Energized</option>
              <option>Calm</option>
              <option>Tired</option>
              <option>Stressed</option>
            </Select>
            <Input type="number" min={1} max={5} value={energy} onChange={(e) => setEnergy(Number(e.target.value))} placeholder="Energy 1-5" title="Energy (1-5)" />
            <Input type="number" min={1} max={5} value={hunger} onChange={(e) => setHunger(Number(e.target.value))} placeholder="Hunger 1-5" title="Hunger (1-5)" />
            <Input type="number" min={1} max={5} value={digestion} onChange={(e) => setDigestion(Number(e.target.value))} placeholder="Digestion 1-5" title="Digestion (1-5)" />
            <Input placeholder="Tags (comma-sep)" value={tagsText} onChange={(e) => setTagsText(e.target.value)} />
          </div>
          <Button type="submit">
            <Plus className="h-4 w-4" /> Save Entry
          </Button>
        </form>
      </Card>

      {state.diaryEntries.length > 0 && (
        <div className="relative max-w-md">
          <Search className="h-4 w-4 absolute left-3 top-3 text-[var(--text-secondary)]" />
          <Input placeholder="Search diary entries or tags..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState icon={<NotebookPen className="h-6 w-6" />} title="No Diary Entries Yet" description="Write your first reflection above to track mindset, digestion, and consistency over time." />
      ) : (
        <div className="space-y-3">
          {filtered.map((entry) => (
            <Card key={entry.id} className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-2xl font-bold uppercase">{entry.title}</h3>
                    <Badge variant="cyan">{entry.mood}</Badge>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {entry.entryDate} · Energy {entry.energy}/5 · Hunger {entry.hunger}/5 · Digestion {entry.digestion}/5
                  </p>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-[#8F1D2C]" onClick={() => deleteDiaryEntry(entry.id)} aria-label="Delete diary entry">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-sm text-[var(--text-primary)] whitespace-pre-wrap">{entry.content}</p>
              {entry.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {entry.tags.map((t) => (
                    <Badge key={t} variant="neutral">#{t}</Badge>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
