'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Trash2, Utensils } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { Badge, Button, Card, EmptyState, Input, PageHeader, Select, StatCard } from '@/components/ui/primitives';
import { formatINR } from '@/lib/utils';

const MEAL_SLOTS = ['Breakfast', 'Portable Snack', 'Lunch', 'Pre-Workout', 'Post-Workout Dinner', 'Late Snack'];

export default function NutritionPage() {
  const { state, today, allFoods, addMealLog, deleteMealLog, pushToast } = useApp();
  const [selectedDate, setSelectedDate] = useState(today);
  React.useEffect(() => {
    setSelectedDate(today);
  }, [today]);
  const [foodId, setFoodId] = useState(allFoods[0]?.id || '');
  const [servings, setServings] = useState(1);
  const [slot, setSlot] = useState('Breakfast');

  const dayLogs = useMemo(
    () => state.mealLogs.filter((m) => m.logDate === selectedDate),
    [state.mealLogs, selectedDate]
  );

  const totals = useMemo(
    () =>
      dayLogs.reduce(
        (acc, m) => ({
          calories: acc.calories + m.calories,
          protein: acc.protein + m.proteinG,
          carbs: acc.carbs + m.carbsG,
          fat: acc.fat + m.fatG,
          cost: acc.cost + m.costInr,
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0, cost: 0 }
      ),
    [dayLogs]
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const food = allFoods.find((f) => f.id === foodId);
    if (!food) return;
    const mult = Math.max(0.1, Number(servings) || 1);
    addMealLog({
      logDate: selectedDate,
      mealSlot: slot,
      foodId: food.id,
      foodName: food.name,
      servings: mult,
      calories: Math.round(food.calories * mult),
      proteinG: Math.round(food.proteinG * mult * 10) / 10,
      carbsG: Math.round(food.carbsG * mult * 10) / 10,
      fatG: Math.round(food.fatG * mult * 10) / 10,
      costInr: Math.round(food.estimatedCostInr * mult),
    });
    pushToast('Meal item logged', 'success', `${mult}× ${food.name}`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Lean Bulk Fuel Tracker"
        title="Nutrition"
        subtitle={`Goal: ${state.profile.dailyCalorieTarget} kcal · ${state.profile.dailyProteinTargetG} g protein daily. Shifting smoothly from 2 meals/day to 4–5 balanced feeds.`}
        actions={
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-auto"
          />
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <StatCard
          label="Calories"
          value={`${Math.round(totals.calories)}`}
          subvalue={`of ${state.profile.dailyCalorieTarget} kcal`}
          accent="lime"
        />
        <StatCard
          label="Protein"
          value={`${Math.round(totals.protein)}g`}
          subvalue={`of ${state.profile.dailyProteinTargetG}g`}
          accent="lime"
        />
        <StatCard
          label="Carbs"
          value={`${Math.round(totals.carbs)}g`}
          subvalue={`of ${state.profile.dailyCarbTargetG}g`}
          accent="cyan"
        />
        <StatCard
          label="Fats"
          value={`${Math.round(totals.fat)}g`}
          subvalue={`of ${state.profile.dailyFatTargetG}g`}
        />
        <StatCard
          label="Est. Cost"
          value={formatINR(totals.cost)}
          subvalue="Indian market avg"
          accent="warning"
        />
      </div>

      {/* Add Food Form */}
      <Card>
        <h2 className="font-display text-xl font-bold uppercase mb-3">Quick Add Food</h2>
        <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
          <div className="sm:col-span-3">
            <label className="text-[11px] uppercase text-[var(--text-secondary)]">Meal Slot</label>
            <Select value={slot} onChange={(e) => setSlot(e.target.value)} className="mt-1">
              {MEAL_SLOTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Select>
          </div>
          <div className="sm:col-span-5">
            <label className="text-[11px] uppercase text-[var(--text-secondary)]">Food Item</label>
            <Select value={foodId} onChange={(e) => setFoodId(e.target.value)} className="mt-1">
              {allFoods.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.servingLabel} · {f.calories} kcal · {f.proteinG}g P)
                </option>
              ))}
            </Select>
          </div>
          <div className="sm:col-span-2">
            <label className="text-[11px] uppercase text-[var(--text-secondary)]">Servings</label>
            <Input
              type="number"
              step="0.25"
              min="0.25"
              value={servings}
              onChange={(e) => setServings(Number(e.target.value) || 1)}
              className="mt-1 tabular-nums"
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" className="w-full">
              <Plus className="h-4 w-4" /> Log
            </Button>
          </div>
        </form>
      </Card>

      {/* Meal Logs */}
      {dayLogs.length === 0 ? (
        <EmptyState
          icon={<Utensils className="h-6 w-6" />}
          title="No Meals Logged for This Date"
          description="Log your breakfast, portable class snack, lunch, pre-workout, and post-workout dinner to track true calorie and protein totals."
        />
      ) : (
        <div className="space-y-3">
          {MEAL_SLOTS.map((s) => {
            const items = dayLogs.filter((m) => m.mealSlot === s);
            if (items.length === 0) return null;
            const slotCal = items.reduce((sum, i) => sum + i.calories, 0);
            const slotProt = items.reduce((sum, i) => sum + i.proteinG, 0);
            return (
              <Card key={s} className="space-y-2.5">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
                  <h3 className="font-display text-xl font-bold uppercase">{s}</h3>
                  <Badge variant="lime">{Math.round(slotCal)} kcal · {Math.round(slotProt)}g P</Badge>
                </div>
                {items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-2 text-sm">
                    <div className="min-w-0">
                      <p className="font-medium truncate">
                        {item.servings}× {item.foodName}
                      </p>
                      <p className="text-[11px] text-[var(--text-secondary)]">
                        {item.calories} kcal · P {item.proteinG}g · C {item.carbsG}g · F {item.fatG}g · {formatINR(item.costInr)}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-[#8F1D2C]"
                      aria-label="Delete food log"
                      onClick={() => deleteMealLog(item.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
