import Link from 'next/link';
import { MessageSquare, Zap, Shield, Users, ArrowRight, Sparkles } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-65px)] px-6 py-12">
      {/* Hero */}
      <div className="max-w-4xl text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-medium">
          <Sparkles className="w-4 h-4" /> Next-Generation Messaging Interface
        </div>
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white">
          Real-Time Collaboration, <br />
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Simplified Beyond Limits.
          </span>
        </h1>
        <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto">
          Experience zero-latency messaging, seamless group creation, and intelligent dynamic scrolling built for production workflows.
        </p>
        <div className="flex flex-wrap justify-center gap-4 pt-4">
          <Link href="/app" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition shadow-lg shadow-indigo-500/20">
            Launch Application <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/api-docs" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold transition border border-slate-700">
            View API Documentation
          </Link>
        </div>
      </div>

      {/* Interactive Feature Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full mt-20">
        <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition">
          <Zap className="w-8 h-8 text-indigo-400 mb-4" />
          <h3 className="text-lg font-bold text-white mb-2">Instant WebSocket Sync</h3>
          <p className="text-sm text-slate-400">Automatic updates and smooth user detection keep conversations fluid without refreshing.</p>
        </div>
        <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition">
          <Users className="w-8 h-8 text-purple-400 mb-4" />
          <h3 className="text-lg font-bold text-white mb-2">Group Dynamics</h3>
          <p className="text-sm text-slate-400">Effortlessly manage 1-on-1 chats or high-velocity group channels with multi-participant setup.</p>
        </div>
        <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition">
          <Shield className="w-8 h-8 text-pink-400 mb-4" />
          <h3 className="text-lg font-bold text-white mb-2">Smart Auto-Scroll</h3>
          <p className="text-sm text-slate-400">Intelligent viewport locking preserves reading history while auto-pinning new messages when at bottom.</p>
        </div>
      </div>
    </div>
  );
}