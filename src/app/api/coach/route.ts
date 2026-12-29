import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const CoachRequestSchema = z.object({
  prompt: z.string().min(1).max(2000),
  context: z.object({
    name: z.string(),
    currentWeightKg: z.number(),
    targetWeight1Kg: z.number(),
    targetWeight2Kg: z.number(),
    dailyCalorieTarget: z.number(),
    dailyProteinTargetG: z.number(),
    recentSessionsCount: z.number(),
    todayCalories: z.number(),
    todayProtein: z.number(),
    todayWaterMl: z.number(),
    lastSleepHours: z.number().nullable(),
    language: z.enum(['en', 'hinglish']).optional(),
  }),
});

function buildDeterministicResponse(
  prompt: string,
  ctx: z.infer<typeof CoachRequestSchema>['context']
): string {
  const q = prompt.toLowerCase();
  const remaining1 = Math.max(0, Math.round((ctx.targetWeight1Kg - ctx.currentWeightKg) * 10) / 10);
  const isHinglish = ctx.language === 'hinglish';

  if (q.includes('calorie') || q.includes('diet') || q.includes('eat') || q.includes('meal') || q.includes('veg') || q.includes('protein')) {
    const gapKcal = Math.max(0, Math.round(ctx.dailyCalorieTarget - ctx.todayCalories));
    const gapProt = Math.max(0, Math.round(ctx.dailyProteinTargetG - ctx.todayProtein));
    return isHinglish
      ? `**Fuel Check (${ctx.name}):** Aaj abhi tak **${Math.round(ctx.todayCalories)} kcal** aur **${Math.round(ctx.todayProtein)} g protein** log hua hai.\n\n- Daily gap: **${gapKcal} kcal** aur **${gapProt} g protein** baki hai.\n- Goal: ${ctx.currentWeightKg} kg → ${ctx.targetWeight1Kg} kg (+${remaining1} kg).\n- Veg practical upgrade: 2 meals/day se smoothly 4 meals/day pe shift karo — morning oats+whey+banana, class ke liye peanuts/dates, lunch mein dal+paneer+rice, aur 9:50 PM dinner mein roti+soya chunks+sabzi.\n- Har meal mein kam se kam 25–30 g protein rakho!`
      : `**Nutrition Coaching (${ctx.name}):** So far today you have logged **${Math.round(ctx.todayCalories)} kcal** and **${Math.round(ctx.todayProtein)} g protein**.\n\n- Remaining today: **${gapKcal} kcal** and **${gapProt} g protein** to hit your ${ctx.dailyCalorieTarget} kcal / ${ctx.dailyProteinTargetG} g targets.\n- Phase 1 Bulk: ${ctx.currentWeightKg} kg → ${ctx.targetWeight1Kg} kg (${remaining1} kg remaining). Aim for **+0.25 to +0.35 kg/week**.\n- Because you currently eat ~2 meals/day around your 8:40 AM–2:00 PM class, add a quick **6:15 PM pre-workout snack** (bread + peanut butter + banana) and a **portable 11:30 AM snack** (roasted peanuts/dates/sattu). Prioritize paneer, soya chunks, dal + rice, curd, whey, and occasional eggs.`;
  }

  if (q.includes('sleep') || q.includes('tired') || q.includes('recover') || q.includes('bedtime')) {
    const sleepNote =
      ctx.lastSleepHours !== null
        ? `Your latest logged sleep is **${ctx.lastSleepHours.toFixed(1)} h**.`
        : 'No sleep entries are logged yet — start tracking in Sleep Tracker tonight.';
    return `**Recovery & Sleep Strategy:** ${sleepNote}\n\n- Current routine bedtime: **1:00 AM** → target **11:30 PM**.\n- Pull bedtime earlier gradually by **15 minutes every 4–5 days** (1:00 → 12:45 → 12:30 → 12:15 → 12:00 → 11:30 PM).\n- After your 9:40 PM return home: eat dinner at **9:50 PM**, dim bright overhead lights at **11:00 PM**, keep caffeine off after 2:30 PM, and park the phone away from bed.\n- Remember: muscle hypertrophy happens during deep sleep, not only inside the gym.`;
  }

  if (q.includes('overload') || q.includes('weight') || q.includes('rep') || q.includes('assist') || q.includes('bench') || q.includes('leg')) {
    return `**Progressive Overload Guidance:** You have **${ctx.recentSessionsCount}** recent completed session(s) logged.\n\n- Use **double progression** with **1–2 clean RIR** (failure is never required).\n- When you hit the TOP of your target rep range across all working sets with **0 assisted reps** and crisp form, add **+2.5 kg** on compounds (Leg Press, Bench, RDL, Rows) or **+1.25 kg** on isolations.\n- Always keep **assisted reps separate**: assisted volume is logged for awareness only and **never counts as an independent strength PR**.\n- Watch **front-delt & triceps overlap** between Monday (Shoulders), Wednesday (Chest/Triceps A), and Saturday (Chest/Triceps B).`;
  }

  if (q.includes('2028') || q.includes('compet') || q.includes('stage') || q.includes('abs')) {
    return `**2028 Natural Bodybuilding Roadmap:**\n\n- **Now → 64 kg (Phase 1):** Build sustainable lean tissue without rushing fat gain. Confirm your height (177.8 cm) and training experience in Profile.\n- **64 kg → 68 kg (Phase 2):** Prioritize balanced symmetry across quads, hamstrings, lats, upper chest, and lateral/rear delts.\n- **Core/Abs:** Since you haven't started abs training yet, enable the optional core block on Tuesday/Friday once your main 6-day routine feels effortless (2 sets each, progressive loading).\n- **Early 2028:** Begin a calm 16–20 week natural prep cut with consistent posing practice.`;
  }

  return `**SIDDH FITNESS OS Coach Snapshot**\n\n- **Weight Goal:** ${ctx.currentWeightKg} kg → ${ctx.targetWeight1Kg} kg (${remaining1} kg to Target 1, then ${ctx.targetWeight2Kg} kg).\n- **Today's Fuel:** ${Math.round(ctx.todayCalories)} / ${ctx.dailyCalorieTarget} kcal · ${Math.round(ctx.todayProtein)} / ${ctx.dailyProteinTargetG} g protein · ${(ctx.todayWaterMl / 1000).toFixed(2)} L water.\n- **Recent Training:** ${ctx.recentSessionsCount} completed session(s).\n\nAsk me specifically about **nutrition & veg protein**, **progressive overload**, **sleep shift from 1:00 AM**, **shoulder/tricep fatigue**, or your **2028 natural bodybuilding plan**.`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = CoachRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid request payload' }, { status: 400 });
    }

    const { prompt, context } = parsed.data;
    const systemPrompt = `You are Siddh's private natural bodybuilding & performance coach inside SIDDH FITNESS OS.
Profile: ${context.name}, ${context.currentWeightKg} kg aiming for ${context.targetWeight1Kg} kg then ${context.targetWeight2Kg} kg. 2028 natural bodybuilding goal. 6-day A/B split (Sun rest). Primarily vegetarian (occasional eggs/non-veg). Daily calories target: ${context.dailyCalorieTarget} kcal, protein: ${context.dailyProteinTargetG} g. Current logged today: ${context.todayCalories} kcal, ${context.todayProtein} g protein, ${context.todayWaterMl} ml water. Recent completed sessions: ${context.recentSessionsCount}. Sleep: ${context.lastSleepHours ?? 'none logged'}.
Rules: Evidence-based, concise, encouraging, never promote steroids/PEDs or reckless training to failure, never count assisted reps as independent PRs, respond in ${context.language === 'hinglish' ? 'friendly Hinglish + English terms' : 'clear English'}.`;

    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
          }),
        }
      );
      if (resp.ok) {
        const data = await resp.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          return NextResponse.json({ reply: text, source: 'gemini' });
        }
      }
    }

    const openaiKey = process.env.OPENAI_API_KEY;
    if (openaiKey) {
      const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: prompt },
          ],
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        const text = data?.choices?.[0]?.message?.content;
        if (text) {
          return NextResponse.json({ reply: text, source: 'openai' });
        }
      }
    }

    return NextResponse.json({
      reply: buildDeterministicResponse(prompt, context),
      source: 'local-engine',
    });
  } catch {
    return NextResponse.json({ error: 'Coach service error' }, { status: 500 });
  }
}
