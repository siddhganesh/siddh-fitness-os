'use client';

import React from 'react';
import { CalendarPlus, CheckCircle2 } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { Badge, Button, Card, PageHeader } from '@/components/ui/primitives';
import { formatINR } from '@/lib/utils';

export default function MealPlannerPage() {
  const { state, today, addMealLog, pushToast } = useApp();

  const handleLogSlot = (slotLabel: string, items: typeof state.mealPlanTemplates[0]['slots'][0]['items']) => {
    for (const item of items) {
      addMealLog({
        logDate: today,
        mealSlot: slotLabel === 'Portable Snack (Optional)' ? 'Portable Snack' : slotLabel,
        foodId: item.foodId,
        foodName: item.foodName,
        servings: item.servings,
        calories: item.calories,
        proteinG: item.proteinG,
        carbsG: item.carbsG,
        fatG: item.fatG,
        costInr: item.costInr,
      });
    }
    pushToast(`${slotLabel} logged!`, 'success', 'Added directly to today’s Nutrition log.');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Class & Evening Gym Blueprint"
        title="Meal Planner"
        subtitle="Practical templates bridging 2 meals/day to 4–5 balanced vegetarian-first meals around your 8:40 AM–2:00 PM classes and 7:20 PM gym."
      />

      {state.mealPlanTemplates.map((tmpl) => {
        const totals = tmpl.slots.reduce(
          (acc, slot) => {
            for (const i of slot.items) {
              acc.kcal += i.calories;
              acc.protein += i.proteinG;
              acc.carbs += i.carbsG;
              acc.fat += i.fatG;
              acc.cost += i.costInr;
            }
            return acc;
          },
          { kcal: 0, protein: 0, carbs: 0, fat: 0, cost: 0 }
        );

        return (
          <Card key={tmpl.id} className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  {tmpl.isActive && <Badge variant="lime">Active Template</Badge>}
                  <Badge variant="cyan">{tmpl.slots.length} Slots</Badge>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase">{tmpl.name}</h2>
                <p className="text-xs text-[var(--text-secondary)] mt-1 max-w-2xl">{tmpl.description}</p>
              </div>
              <div className="text-left sm:text-right shrink-0">
                <p className="font-display text-2xl font-bold text-[var(--accent-primary)] tabular-nums">
                  {Math.round(totals.kcal)} kcal · {Math.round(totals.protein)}g P
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  C {Math.round(totals.carbs)}g · F {Math.round(totals.fat)}g · Est. {formatINR(totals.cost)}/day
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {tmpl.slots.map((slot) => {
                const slotKcal = slot.items.reduce((s, i) => s + i.calories, 0);
                const slotProt = slot.items.reduce((s, i) => s + i.proteinG, 0);
                const slotCost = slot.items.reduce((s, i) => s + i.costInr, 0);

                return (
                  <div
                    key={slot.id}
                    className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div>
                          <p className="text-[11px] font-mono text-[var(--accent-secondary)]">{slot.time}</p>
                          <h3 className="font-display text-xl font-bold uppercase">{slot.label}</h3>
                        </div>
                        <Badge variant="neutral">
                          {Math.round(slotKcal)} kcal · {Math.round(slotProt)}g P
                        </Badge>
                      </div>
                      <ul className="space-y-1 text-xs text-[var(--text-secondary)]">
                        {slot.items.map((item, idx) => (
                          <li key={idx} className="flex justify-between gap-2">
                            <span className="text-[var(--text-primary)]">
                              {item.servings}× {item.foodName}
                            </span>
                            <span className="shrink-0 tabular-nums">{item.proteinG}g P</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)]">
                      <span className="text-[11px] text-[var(--text-secondary)]">Est. {formatINR(slotCost)}</span>
                      <Button size="sm" variant="secondary" onClick={() => handleLogSlot(slot.label, slot.items)}>
                        <CalendarPlus className="h-3.5 w-3.5 text-[var(--accent-primary)]" /> Log Today
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2 text-xs text-[#2F6F4E]">
              <CheckCircle2 className="h-4 w-4" /> Click &ldquo;Log Today&rdquo; on any slot to instantly push items into your Nutrition tracker.
            </div>
          </Card>
        );
      })}
    </div>
  );
}
