import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { prompt, platform } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt required' }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      // Fallback mock for demo / production without key
      const mocks: Record<string, string> = {
        x: `Just launched something big for traders 🚀\n\n${prompt}\n\nBuilt with AI. Live now. What do you think?`,
        linkedin: `Excited to share: ${prompt}\n\nThis changes how retail traders approach momentum.\n\n#AI #Trading #SaaS`,
        instagram: `New drop 👀\n${prompt}\n\nLink in bio`,
        tiktok: `POV: You just found the AI tool that actually helps you trade better\n${prompt}`,
      };
      return NextResponse.json({ content: mocks[platform] || mocks.x });
    }

    const system = `You are an expert social media copywriter. Write a high-engagement post for ${platform}. Keep it concise, natural, and optimized for the platform.`;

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
        max_tokens: 400,
        temperature: 0.8,
      }),
    });

    if (!response.ok) {
      throw new Error('OpenAI API error');
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || 'No content generated';

    return NextResponse.json({ content });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Generation failed' }, { status: 500 });
  }
}
