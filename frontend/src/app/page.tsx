import Link from 'next/link';
import { ArrowRight, BookOpen, Presentation, Code } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="px-6 py-4 flex items-center justify-between border-b bg-white">
        <div className="font-bold text-xl flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-primary text-white flex items-center justify-center">E</div>
          EduPlatform
        </div>
        <div className="flex gap-4 items-center">
          <Link href="/login" className="font-medium text-slate-600 hover:text-slate-900 transition">Log in</Link>
          <Link href="/register" className="bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-primary/90 transition">
            Sign up
          </Link>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-20 text-center">
        <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tight max-w-4xl mx-auto mb-6">
          Master new skills with <span className="text-primary">expert-led</span> courses.
        </h1>
        <p className="text-lg text-slate-500 max-w-2xl mx-auto mb-10">
          Join our premium learning platform to transform your career. Interactive UI, live sessions, and comprehensive materials.
        </p>
        
        <Link href="/register" className="inline-flex items-center gap-2 bg-primary text-white text-lg font-medium px-8 py-4 rounded-full hover:bg-primary/90 hover:scale-105 transition-all shadow-lg shadow-primary/20">
          Start Learning Now <ArrowRight className="w-5 h-5" />
        </Link>
        
        <div className="grid md:grid-cols-3 gap-8 mt-24 max-w-5xl mx-auto text-left">
          <div className="bg-white p-6 rounded-2xl shadow-sm border">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-4"><BookOpen /></div>
            <h3 className="font-bold text-xl mb-2">Rich Content</h3>
            <p className="text-slate-500 text-sm">Access high-quality videos and comprehensive documentation curated by top teachers.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border">
            <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center mb-4"><Presentation /></div>
            <h3 className="font-bold text-xl mb-2">Live Sessions</h3>
            <p className="text-slate-500 text-sm">Join real-time, interactive classes to engage directly with instructors and peers.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-4"><Code /></div>
            <h3 className="font-bold text-xl mb-2">Practical Skills</h3>
            <p className="text-slate-500 text-sm">Focus on practical application that gets you ready for real-world scenarios.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
