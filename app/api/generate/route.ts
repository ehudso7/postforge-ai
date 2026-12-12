import { NextRequest, NextResponse } from 'next/server';

// Simple in-memory rate limit (resets on redeploy; use Redis/Upstash in production)
const usage = new Map<string, { count: number; reset: number }>();

const FREE_LIMIT = 5;
const WINDOW_MS = 24 * 60 * 60 * 1000;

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

    // Check if user is Pro (placeholder – replace with real auth/DB check)
    const isPro = req.headers.get('x-user-plan') === 'pro';

    if (!isPro && record.count >= FREE_LIMIT) {
      return NextResponse.json(
        { error: 'Free limit reached. Upgrade to Pro for unlimited generations.', limitReached: true },
        { status: 429 }
      );
    }

    const { prompt, platform } = await req.json();
    if (!prompt) {
      return NextResponse.json({ error: 'Prompt required' }, { status: 400 });
    }

    record.count += 1;

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      const mocks: Record<string, string> = {
        x: `🚀 ${prompt}\n\nBuilt with PostForge AI. What's your take?`,
        linkedin: `Excited to share: ${prompt}\n\n#AI #Content #Growth`,
        instagram: `${prompt}\n\nGenerated with PostForge AI`,
        tiktok: `POV: ${prompt}`,
      };
      return NextResponse.json({
        content: mocks[platform] || mocks.x,
        remaining: isPro ? 'unlimited' : FREE_LIMIT - record.count,
      });
    }

    const system = `You are an expert social media copywriter. Write a high-engagement post for ${platform}. Keep it concise, natural, and optimized for the platform. Include relevant emojis and hashtags where appropriate.`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: prompt },
        ],
        max_tokens: 500,
        temperature: 0.8,
      }),
    });

    if (!response.ok) throw new Error('OpenAI API error');

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || 'No content generated';

    return NextResponse.json({
      content,
      remaining: isPro ? 'unlimited' : FREE_LIMIT - record.count,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Generation failed' }, { status: 500 });
  }
}
