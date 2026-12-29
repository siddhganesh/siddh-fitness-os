export interface CoachContext {
  name: string;
  currentWeightKg: number;
  targetWeight1Kg: number;
  targetWeight2Kg: number;
  dailyCalorieTarget: number;
  dailyProteinTargetG: number;
  recentSessionsCount: number;
  todayCalories: number;
  todayProtein: number;
  todayWaterMl: number;
  lastSleepHours: number | null;
  language?: 'en' | 'hinglish';
}

export function buildLocalCoachReply(prompt: string, ctx: CoachContext): string {
  const q = prompt.toLowerCase();
  const remaining1 = Math.max(0, Math.round((ctx.targetWeight1Kg - ctx.currentWeightKg) * 10) / 10);
  const isHinglish = ctx.language === 'hinglish';

  if (
    q.includes('calorie') ||
    q.includes('diet') ||
    q.includes('eat') ||
    q.includes('meal') ||
    q.includes('veg') ||
    q.includes('protein')
  ) {
    const gapKcal = Math.max(0, Math.round(ctx.dailyCalorieTarget - ctx.todayCalories));
    const gapProt = Math.max(0, Math.round(ctx.dailyProteinTargetG - ctx.todayProtein));
    return isHinglish
      ? `**Fuel Check (${ctx.name}):** Aaj abhi tak **${Math.round(ctx.todayCalories)} kcal** aur **${Math.round(ctx.todayProtein)} g protein** log hua hai.\n\n- Gap: **${gapKcal} kcal** aur **${gapProt} g protein** baki hai.\n- Goal: ${ctx.currentWeightKg} kg → ${ctx.targetWeight1Kg} kg (+${remaining1} kg).\n- Veg practical upgrade: morning oats+whey+banana, class ke liye peanuts/dates, lunch mein dal+paneer+rice, aur 9:50 PM dinner mein roti+soya chunks+sabzi.`
      : `**Nutrition Coaching (${ctx.name}):** So far today you have logged **${Math.round(ctx.todayCalories)} kcal** and **${Math.round(ctx.todayProtein)} g protein**.\n\n- Remaining today: **${gapKcal} kcal** and **${gapProt} g protein** to hit your ${ctx.dailyCalorieTarget} kcal / ${ctx.dailyProteinTargetG} g targets.\n- Phase 1 Bulk: ${ctx.currentWeightKg} kg → ${ctx.targetWeight1Kg} kg (${remaining1} kg remaining). Aim for **+0.25 to +0.35 kg/week**.\n- Add a quick **6:15 PM pre-workout snack** (bread + peanut butter + banana) and a **portable 11:30 AM snack** (roasted peanuts/dates/sattu). Prioritize paneer, soya chunks, dal + rice, curd, whey, and occasional eggs.`;
  }

  if (q.includes('sleep') || q.includes('tired') || q.includes('recover') || q.includes('bedtime')) {
    const sleepNote =
      ctx.lastSleepHours !== null
        ? `Your latest logged sleep is **${ctx.lastSleepHours.toFixed(1)} h**.`
        : 'No sleep entries are logged yet — start tracking in Sleep Tracker tonight.';
    return `**Recovery & Sleep Strategy:** ${sleepNote}\n\n- Current routine bedtime: **1:00 AM** → target **11:30 PM**.\n- Pull bedtime earlier by **15 minutes every 4–5 days**.\n- After 9:40 PM return home: dinner at **9:50 PM**, dim lights at **11:00 PM**, avoid caffeine after 2:30 PM.`;
  }

  if (
    q.includes('overload') ||
    q.includes('weight') ||
    q.includes('rep') ||
    q.includes('assist') ||
    q.includes('bench') ||
    q.includes('leg')
  ) {
    return `**Progressive Overload Guidance:** You have **${ctx.recentSessionsCount}** completed session(s) logged.\n\n- Use **double progression** with **1–2 clean RIR** (failure is never required).\n- Hit the top of your rep range across all working sets with **0 assisted reps**, then add **+2.5 kg** (compounds) or **+1.25 kg** (isolations).\n- Assisted reps **never count** as independent strength PRs.`;
  }

  if (q.includes('2028') || q.includes('compet') || q.includes('stage') || q.includes('abs')) {
    return `**2028 Natural Bodybuilding Roadmap:**\n\n- **Now → 64 kg:** Lean surplus, movement mastery, sleep shift to 11:30 PM.\n- **64 → 68 kg:** Build symmetry across quads, hamstrings, lats, upper chest, and lateral/rear delts.\n- **Abs:** Turn on the optional core blocks on Tue/Fri once your 6-day routine feels effortless.\n- **Early 2028:** Calm 16–20 week natural prep cut with posing practice.`;
  }

  return `**SIDDH FITNESS OS Coach Snapshot**\n\n- **Weight Goal:** ${ctx.currentWeightKg} kg → ${ctx.targetWeight1Kg} kg (${remaining1} kg to Phase 1, then ${ctx.targetWeight2Kg} kg).\n- **Today's Fuel:** ${Math.round(ctx.todayCalories)} / ${ctx.dailyCalorieTarget} kcal · ${Math.round(ctx.todayProtein)} / ${ctx.dailyProteinTargetG} g protein · ${(ctx.todayWaterMl / 1000).toFixed(2)} L water.\n- **Sessions Completed:** ${ctx.recentSessionsCount}\n\nAsk about **veg protein & calories**, **progressive overload**, **sleep shift from 1:00 AM**, or **2028 prep**.`;
}
