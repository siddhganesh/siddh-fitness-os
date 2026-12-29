'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { Badge, Button, Card, Input, PageHeader, Select } from '@/components/ui/primitives';
import { formatINR, generateId } from '@/lib/utils';
import type { DietType } from '@/types';

export default function FoodLibraryPage() {
  const { allFoods, addCustomFood, pushToast } = useApp();
  const [query, setQuery] = useState('');
  const [dietFilter, setDietFilter] = useState('All');
  const [showAdd, setShowAdd] = useState(false);

  const [name, setName] = useState('');
  const [dietType, setDietType] = useState<DietType>('veg');
  const [servingLabel, setServingLabel] = useState('100 g');
  const [calories, setCalories] = useState(100);
  const [proteinG, setProteinG] = useState(10);
  const [carbsG, setCarbsG] = useState(10);
  const [fatG, setFatG] = useState(2);
  const [cost, setCost] = useState(20);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allFoods.filter((f) => {
      if (dietFilter !== 'All' && f.dietType !== dietFilter) return false;
      if (!q) return true;
      return f.name.toLowerCase().includes(q) || f.category.toLowerCase().includes(q);
    });
  }, [allFoods, query, dietFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addCustomFood({
      id: `custom-${generateId()}`,
      name: name.trim(),
      category: 'Custom',
      dietType,
      servingLabel,
      servingGrams: 100,
      calories: Number(calories) || 0,
      proteinG: Number(proteinG) || 0,
      carbsG: Number(carbsG) || 0,
      fatG: Number(fatG) || 0,
      fiberG: 0,
      estimatedCostInr: Number(cost) || 0,
      isCustom: true,
    });
    setName('');
    setShowAdd(false);
    pushToast('Custom food saved', 'success');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`${allFoods.length} Indian & Gym Staple Foods`}
        title="Food Library"
        subtitle="Tailored for primarily vegetarian diets with occasional eggs & non-veg. Estimated pricing in INR."
        actions={
          <Button onClick={() => setShowAdd((v) => !v)}>
            <Plus className="h-4 w-4" /> Add Custom Food
          </Button>
        }
      />

      {showAdd && (
        <Card>
          <form onSubmit={handleCreate} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="col-span-2">
              <label className="text-[11px] uppercase text-[var(--text-secondary)]">Food Name</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. Besan Chilla" className="mt-1" />
            </div>
            <div>
              <label className="text-[11px] uppercase text-[var(--text-secondary)]">Diet Type</label>
              <Select value={dietType} onChange={(e) => setDietType(e.target.value as DietType)} className="mt-1">
                <option value="veg">Vegetarian</option>
                <option value="dairy">Dairy</option>
                <option value="egg">Egg</option>
                <option value="non_veg">Non-Veg</option>
                <option value="supplement">Supplement</option>
              </Select>
            </div>
            <div>
              <label className="text-[11px] uppercase text-[var(--text-secondary)]">Serving</label>
              <Input value={servingLabel} onChange={(e) => setServingLabel(e.target.value)} className="mt-1" />
            </div>
            <div>
              <label className="text-[11px] uppercase text-[var(--text-secondary)]">Calories</label>
              <Input type="number" value={calories} onChange={(e) => setCalories(Number(e.target.value))} className="mt-1" />
            </div>
            <div>
              <label className="text-[11px] uppercase text-[var(--text-secondary)]">Protein (g)</label>
              <Input type="number" step="0.1" value={proteinG} onChange={(e) => setProteinG(Number(e.target.value))} className="mt-1" />
            </div>
            <div>
              <label className="text-[11px] uppercase text-[var(--text-secondary)]">Carbs (g)</label>
              <Input type="number" step="0.1" value={carbsG} onChange={(e) => setCarbsG(Number(e.target.value))} className="mt-1" />
            </div>
            <div>
              <label className="text-[11px] uppercase text-[var(--text-secondary)]">Fat (g) / ₹ Cost</label>
              <div className="flex gap-1.5 mt-1">
                <Input type="number" step="0.1" value={fatG} onChange={(e) => setFatG(Number(e.target.value))} />
                <Input type="number" value={cost} onChange={(e) => setCost(Number(e.target.value))} />
              </div>
            </div>
            <div className="col-span-2 sm:col-span-4 flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setShowAdd(false)}>Cancel</Button>
              <Button type="submit">Save Food</Button>
            </div>
          </form>
        </Card>
      )}

      <Card className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="h-4 w-4 absolute left-3 top-3 text-[var(--text-secondary)]" />
          <Input placeholder="Search paneer, soya, dal, whey..." value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" />
        </div>
        <Select value={dietFilter} onChange={(e) => setDietFilter(e.target.value)} className="sm:w-48">
          <option value="All">All Diet Types</option>
          <option value="veg">Vegetarian</option>
          <option value="dairy">Dairy</option>
          <option value="supplement">Supplements</option>
          <option value="egg">Eggs</option>
          <option value="non_veg">Non-Veg</option>
        </Select>
      </Card>

      <div className="os-table-wrapper bg-[var(--bg-card)]" role="region" aria-label="Food library table" tabIndex={0}>
        <table className="os-table">
          <thead>
            <tr>
              <th>Food</th>
              <th>Type</th>
              <th>Serving</th>
              <th>kcal</th>
              <th>Protein</th>
              <th>Carbs</th>
              <th>Fat</th>
              <th>Est. Cost</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((f) => (
              <tr key={f.id}>
                <th className="font-semibold text-[var(--text-primary)] whitespace-nowrap">{f.name}</th>
                <td>
                  <Badge variant={f.dietType === 'veg' || f.dietType === 'dairy' ? 'success' : f.dietType === 'supplement' ? 'cyan' : 'warning'}>
                    {f.dietType.replace('_', ' ')}
                  </Badge>
                </td>
                <td className="text-xs text-[var(--text-secondary)] whitespace-nowrap">{f.servingLabel}</td>
                <td className="font-mono tabular-nums">{f.calories}</td>
                <td className="font-mono font-bold text-[var(--accent-primary)] tabular-nums">{f.proteinG}g</td>
                <td className="font-mono tabular-nums">{f.carbsG}g</td>
                <td className="font-mono tabular-nums">{f.fatG}g</td>
                <td className="font-mono tabular-nums whitespace-nowrap">{formatINR(f.estimatedCostInr)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
