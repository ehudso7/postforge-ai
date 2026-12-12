import Link from 'next/link';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="max-w-3xl text-center">
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
          PostForge <span className="text-emerald-400">AI</span>
        </h1>
        <p className="text-xl md:text-2xl text-zinc-400 mb-10">
          Generate viral social content and schedule it across platforms in seconds.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/dashboard"
            className="bg-emerald-500 hover:bg-emerald-600 text-black font-semibold px-8 py-4 rounded-full text-lg transition"
          >
            Launch Dashboard
          </Link>
          <a
            href="#features"
            className="border border-zinc-700 hover:border-zinc-500 px-8 py-4 rounded-full text-lg transition"
          >
            Features
          </a>
        </div>
      </div>
      <section id="features" className="mt-32 grid md:grid-cols-3 gap-8 max-w-5xl">
        <div className="p-6 border border-zinc-800 rounded-2xl">
          <h3 className="text-xl font-semibold mb-2">AI Content Generator</h3>
          <p className="text-zinc-400">Platform-optimized posts, threads, and captions in one click.</p>
        </div>
        <div className="p-6 border border-zinc-800 rounded-2xl">
          <h3 className="text-xl font-semibold mb-2">Smart Scheduler</h3>
          <p className="text-zinc-400">Calendar view to plan and auto-post at optimal times.</p>
        </div>
        <div className="p-6 border border-zinc-800 rounded-2xl">
          <h3 className="text-xl font-semibold mb-2">Multi-Platform</h3>
          <p className="text-zinc-400">X, LinkedIn, Instagram, TikTok ready. Expand easily.</p>
        </div>
      </section>
    </main>
  );
}
