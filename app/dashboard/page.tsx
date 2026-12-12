'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface ScheduledPost {
  id: string;
  content: string;
  platform: string;
  scheduledFor: string;
  status: 'draft' | 'scheduled';
}

export default function Dashboard() {
  const [prompt, setPrompt] = useState('');
  const [platform, setPlatform] = useState('x');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [remaining, setRemaining] = useState<string | number>('5');
  const [scheduled, setScheduled] = useState<ScheduledPost[]>([]);
  const [scheduleDate, setScheduleDate] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('postforge-scheduled');
    if (saved) setScheduled(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem('postforge-scheduled', JSON.stringify(scheduled));
  }, [scheduled]);

  async function generate() {
    setLoading(true);
    setResult('');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, platform }),
      });
      const data = await res.json();
      if (data.limitReached) {
        setResult('Free daily limit reached. Upgrade to Pro for unlimited generations.');
      } else {
        setResult(data.content || 'Error generating content');
        if (data.remaining !== undefined) setRemaining(data.remaining);
      }
    } catch (e) {
      setResult('Failed to generate. Check your connection.');
    }
    setLoading(false);
  }

  function copyContent() {
    if (!result) return;
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function schedulePost() {
    if (!result || !scheduleDate) return;
    const newPost: ScheduledPost = {
      id: Date.now().toString(),
      content: result,
      platform,
      scheduledFor: scheduleDate,
      status: 'scheduled',
    };
    setScheduled([newPost, ...scheduled]);
    setScheduleDate('');
    alert('Post scheduled! (Demo: stored locally. Connect a database + cron for real auto-posting.)');
  }

  async function upgrade() {
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
      else alert('Stripe not configured. Add STRIPE_SECRET_KEY and STRIPE_PRICE_ID_PRO.');
    } catch {
      alert('Checkout unavailable. Configure Stripe keys.');
    }
  }

  return (
    <div className="min-h-screen p-6 md:p-8 max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">PostForge Dashboard</h1>
        <div className="text-sm text-zinc-400">
          Remaining today: <span className="text-emerald-400 font-semibold">{remaining}</span>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">Platform</label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-3"
            >
              <option value="x">X / Twitter</option>
              <option value="linkedin">LinkedIn</option>
              <option value="instagram">Instagram</option>
              <option value="tiktok">TikTok</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">What do you want to post about?</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={4}
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-3"
              placeholder="e.g. Launch of my new AI tool"
            />
          </div>
          <button
            onClick={generate}
            disabled={loading || !prompt}
            className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-black font-semibold py-3 rounded-lg"
          >
            {loading ? 'Generating...' : 'Generate Content'}
          </button>

          {result && (
            <div className="p-5 bg-zinc-900 border border-zinc-700 rounded-2xl">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-semibold">Generated Content</h3>
                <button
                  onClick={copyContent}
                  className="text-sm bg-zinc-800 hover:bg-zinc-700 px-3 py-1 rounded-lg"
                >
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <pre className="whitespace-pre-wrap text-sm text-zinc-200">{result}</pre>

              <div className="mt-4 flex gap-2 items-center">
                <input
                  type="datetime-local"
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm flex-1"
                />
                <button
                  onClick={schedulePost}
                  disabled={!scheduleDate}
                  className="bg-zinc-700 hover:bg-zinc-600 disabled:opacity-50 px-4 py-2 rounded-lg text-sm"
                >
                  Schedule
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="p-5 border border-zinc-800 rounded-2xl">
            <h3 className="font-semibold mb-4">Scheduled Posts</h3>
            {scheduled.length === 0 ? (
              <p className="text-zinc-500 text-sm">No posts scheduled yet.</p>
            ) : (
              <div className="space-y-3 max-h-80 overflow-auto">
                {scheduled.map((post) => (
                  <div key={post.id} className="p-3 bg-zinc-900 rounded-lg text-sm">
                    <div className="flex justify-between text-xs text-zinc-400 mb-1">
                      <span className="uppercase">{post.platform}</span>
                      <span>{new Date(post.scheduledFor).toLocaleString()}</span>
                    </div>
                    <p className="line-clamp-2">{post.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-5 border border-emerald-900 bg-emerald-950/30 rounded-2xl">
            <h3 className="font-semibold mb-2">Upgrade to Pro</h3>
            <p className="text-sm text-zinc-400 mb-4">Unlimited generations + priority support.</p>
            <button
              onClick={upgrade}
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-black font-semibold py-3 rounded-lg"
            >
              Upgrade — $29/mo
            </button>
            <Link href="/pricing" className="block text-center text-xs text-zinc-500 mt-2 hover:text-zinc-300">
              View pricing
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
