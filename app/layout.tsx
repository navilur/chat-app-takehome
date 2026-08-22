import './globals.css';
import Link from 'next/link';

export const metadata = {
  title: 'PulseChat | Next-Gen Realtime Messaging',
  description: 'Ultra-fast, sleek real-time chat web application.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body 
        className="bg-slate-950 text-slate-100 flex flex-col min-h-screen"
        suppressHydrationWarning
      >
        <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
          <Link href="/" className="font-bold text-xl tracking-wider text-indigo-400 hover:text-indigo-300">
            PULSE<span className="text-slate-100">CHAT</span>
          </Link>
          <nav className="flex items-center gap-6 text-sm font-medium">
            <Link href="/" className="hover:text-indigo-400 transition">Landing</Link>
            <Link href="/app" className="hover:text-indigo-400 transition">Web App</Link>
            <Link href="/api-docs" className="hover:text-indigo-400 transition">API Specs</Link>
          </nav>
        </header>
        <main className="flex-1 flex flex-col">{children}</main>
      </body>
    </html>
  );
}