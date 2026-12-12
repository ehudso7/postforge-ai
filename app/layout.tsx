import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'PostForge AI — AI Social Media Content & Scheduler',
  description: 'Generate, schedule, and manage high-performing social content with AI. Built for creators and teams.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-black text-white antialiased">{children}</body>
    </html>
  );
}
