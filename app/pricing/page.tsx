import Link from 'next/link';

export default function Pricing() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8">
      <h1 className="text-4xl font-bold mb-4">Pricing</h1>
      <p className="text-zinc-400 mb-12">Simple, transparent pricing for creators and teams.</p>

      <div className="grid md:grid-cols-2 gap-8 max-w-3xl">
        <div className="p-8 border border-zinc-800 rounded-2xl">
          <h2 className="text-2xl font-semibold mb-2">Free</h2>
          <p className="text-4xl font-bold mb-4">$0</p>
          <ul className="space-y-2 text-zinc-400 mb-6">
            <li>5 generations / day</li>
            <li>All platforms</li>
            <li>Local scheduling</li>
          </ul>
          <Link href="/dashboard" className="block text-center border border-zinc-700 py-3 rounded-lg hover:border-zinc-500">
            Start Free
          </Link>
        </div>
        <div className="p-8 border border-emerald-700 bg-emerald-950/20 rounded-2xl">
          <h2 className="text-2xl font-semibold mb-2">Pro</h2>
          <p className="text-4xl font-bold mb-4">$29<span className="text-lg text-zinc-400">/mo</span></p>
          <ul className="space-y-2 text-zinc-300 mb-6">
            <li>Unlimited generations</li>
            <li>Priority support</li>
            <li>Advanced scheduler (coming)</li>
          </ul>
          <Link href="/dashboard" className="block text-center bg-emerald-500 text-black font-semibold py-3 rounded-lg hover:bg-emerald-600">
            Upgrade
          </Link>
        </div>
      </div>
    </div>
  );
}
