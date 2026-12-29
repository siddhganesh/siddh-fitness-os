import { NextResponse } from 'next/server';

export async function GET() {
  const supabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-project-ref')
  );
  const aiConfigured = Boolean(process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY);
  const visionConfigured = Boolean(process.env.GEMINI_API_KEY);

  return NextResponse.json({
    app: 'SIDDH FITNESS OS',
    tagline: 'BUILD. TRACK. EVOLVE.',
    supabaseConfigured,
    aiConfigured,
    visionConfigured,
    timestamp: new Date().toISOString(),
  });
}
