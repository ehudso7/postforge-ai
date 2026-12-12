'use client';

import { useState } from 'react';

export default function Dashboard() {
  const [prompt, setPrompt] = useState('');
  const [platform, setPlatform] = useState('x');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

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
      setResult(data.content || 'Error generating content');
    } catch (e) {
      setResult('Failed to generate. Check API key or network.');
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">PostForge Dashboard</h1>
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
            <option value="tiktok">TikTok Caption</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">What do you want to post about?</label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={4}
            className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-3"
            placeholder="e.g. Launch of my new AI trading tool for retail traders"
          />
        </div>
        <button
          onClick={generate}
          disabled={loading || !prompt}
          className="bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-black font-semibold px-6 py-3 rounded-lg"
        >
          {loading ? 'Generating...' : 'Generate Content'}
        </button>
        {result && (
          <div className="mt-6 p-6 bg-zinc-900 border border-zinc-700 rounded-2xl">
            <h3 className="font-semibold mb-2">Generated Content</h3>
            <pre className="whitespace-pre-wrap text-sm">{result}</pre>
          </div>
        )}
      </div>
    </div>
  );
}
