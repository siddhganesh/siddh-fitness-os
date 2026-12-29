import { NextRequest, NextResponse } from 'next/server';
import { SYSTEM_EXERCISES } from '@/data/exercises';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('image') as File | null;
    const hint = ((formData.get('hint') as string) || '').toLowerCase();

    if (!file) {
      return NextResponse.json({ error: 'Please provide an image file.' }, { status: 400 });
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      const bytes = await file.arrayBuffer();
      const base64 = Buffer.from(bytes).toString('base64');
      const mimeType = file.type || 'image/jpeg';

      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: 'Identify this gym machine or exercise equipment. Respond ONLY with strict JSON: {"machineName": string, "primaryMuscles": string[], "confidence": number (0-1), "setupTip": string, "matchedExerciseKeywords": string[]}. If unclear, lower confidence below 0.5.',
                  },
                  { inlineData: { mimeType, data: base64 } },
                ],
              },
            ],
          }),
        }
      );

      if (resp.ok) {
        const data = await resp.json();
        const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const jsonMatch = raw.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          const keywords: string[] = parsed.matchedExerciseKeywords || [parsed.machineName || ''];
          const matches = SYSTEM_EXERCISES.filter((ex) =>
            keywords.some(
              (k) =>
                ex.name.toLowerCase().includes(k.toLowerCase()) ||
                ex.equipment.toLowerCase().includes(k.toLowerCase())
            )
          ).slice(0, 4);

          return NextResponse.json({
            mode: 'ai-vision',
            machineName: parsed.machineName,
            primaryMuscles: parsed.primaryMuscles || [],
            confidence: Math.min(0.99, Math.max(0.1, Number(parsed.confidence) || 0.65)),
            setupTip: parsed.setupTip || 'Confirm alignment pins and start light to test joint path.',
            matches: matches.map((m) => ({ id: m.id, name: m.name, equipment: m.equipment })),
            requiresUserConfirmation: true,
          });
        }
      }
    }

    // Honest fallback when GEMINI_API_KEY is not configured
    const haystack = `${file.name} ${hint}`.toLowerCase();
    const candidates = SYSTEM_EXERCISES.filter(
      (ex) =>
        haystack &&
        (ex.name.toLowerCase().includes(hint) ||
          ex.equipment.toLowerCase().includes(hint) ||
          (hint && ex.primaryMuscles.some((m) => m.toLowerCase().includes(hint))))
    ).slice(0, 5);

    return NextResponse.json({
      mode: 'manual-assist',
      machineName: hint ? `Possible match for "${hint}"` : 'AI Vision key not configured',
      primaryMuscles: [],
      confidence: 0,
      setupTip:
        'Add GEMINI_API_KEY to .env.local to enable live photo recognition. Meanwhile, type a quick label or pick the closest machine below to confirm.',
      matches: (candidates.length > 0 ? candidates : SYSTEM_EXERCISES.slice(0, 6)).map((m) => ({
        id: m.id,
        name: m.name,
        equipment: m.equipment,
      })),
      requiresUserConfirmation: true,
    });
  } catch {
    return NextResponse.json({ error: 'Unable to analyze machine photo.' }, { status: 500 });
  }
}
