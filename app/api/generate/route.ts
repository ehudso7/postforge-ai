import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

// Simple in-memory rate limit (resets on redeploy; use Redis/Upstash in production)
const usage = new Map<string, { count: number; reset: number }>();

const FREE_LIMIT = 5;
const PLATFORMS = ['x', 'linkedin', 'instagram', 'tiktok'] as const;

const WINDOW_MS = 24 * 60 * 60 * 1000;

const bodySchema = z.object({
  prompt: z.string().trim().min(1).max(1000),
  platform: z.enum(PLATFORMS),
});

function getClientId(req: NextRequest) {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'anonymous';
}

export async function POST(req: NextRequest) {
  try {
    const clientId = getClientId(req);
    const now = Date.now();
    let record = usage.get(clientId);

    if (!record || now > record.reset) {
      record = { count: 0, reset: now + WINDOW_MS };
      usage.set(clientId, record);
    }

    // There are no accounts yet, so every caller is on the free tier. Plan
    // status must come from a verified session, never from a request header.
    if (record.count >= FREE_LIMIT) {
      return NextResponse.json(
        { error: 'Free limit reached. Upgrade to Pro for unlimited generations.', limitReached: true },
        { status: 429 }
      );
    }

    const parsed = bodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Enter what to post about (up to 1,000 characters) and pick a platform.' },
        { status: 400 },
      );
    }
    const { prompt, platform } = parsed.data;

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'Generation is not available yet.' }, { status: 503 });
    }

    const system = `You are an expert social media copywriter. Write a high-engagement post for ${platform}. Keep it concise, natural, and optimized for the platform. Include relevant emojis and hashtags where appropriate.`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: prompt },
        ],
        max_tokens: 500,
        temperature: 0.8,
      }),
    });

    if (!response.ok) throw new Error('OpenAI API error');

    const data = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = data.choices?.[0]?.message?.content?.trim();
    if (!content) throw new Error('OpenAI returned no content');
    // Count only generations that succeeded.
    record.count += 1;

    return NextResponse.json({
      content,
      remaining: FREE_LIMIT - record.count,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Generation failed' }, { status: 500 });
  }
}
