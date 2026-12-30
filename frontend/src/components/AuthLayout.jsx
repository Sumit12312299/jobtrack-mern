import {
  BarChart3,
  Bell,
  Briefcase,
  CheckCircle2,
  Moon,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import AuthHeroIllustration from './AuthHeroIllustration';

const FEATURES = [
  {
    icon: Briefcase,
    title: 'Clear Pipeline',
    desc: 'Applied → Interview → Selected → Rejected',
    delay: '120ms',
  },
  {
    icon: BarChart3,
    title: 'Visual Analytics',
    desc: 'Interactive donut & monthly bar charts',
    delay: '220ms',
  },
  {
    icon: Bell,
    title: 'Follow-up Alerts',
    desc: 'Smart reminders for 7+ day old applications',
    delay: '320ms',
  },
];

const AuthLayout = ({ title, subtitle, children }) => {
  const { darkMode, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden grid grid-cols-1 lg:grid-cols-12 bg-slate-50 dark:bg-slate-950 transition-colors duration-200">
      {/* Left Hero Panel (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-6 xl:col-span-7 relative overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 text-white px-9 py-6 xl:px-12 xl:py-7 flex-col justify-between">
        {/* Subtle decorative grid & glowing blobs */}
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
        <div className="pointer-events-none absolute -top-20 -right-20 w-80 h-80 rounded-full bg-violet-400/30 blur-3xl animate-float-slow" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 w-96 h-96 rounded-full bg-sky-400/25 blur-3xl animate-float-slow-reverse" />

        {/* Brand */}
        <div className="relative z-10 flex items-center gap-3 animate-fade-up shrink-0">
          <div className="relative w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center shadow-lg">
            <Briefcase className="w-5 h-5 text-white" />
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-indigo-700">
              <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-75" />
            </span>
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight">JobTrack</span>
            <p className="text-[11px] text-indigo-200 leading-tight">MERN Job Application Tracker</p>
          </div>
        </div>

        {/* Hero Copy, Compact Feature Grid & SVG Illustration */}
        <div className="relative z-10 max-w-xl space-y-5 xl:space-y-6 my-auto py-3">
          <div className="animate-fade-up" style={{ animationDelay: '60ms' }}>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white/15 backdrop-blur-md border border-white/20 text-indigo-100 mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Stay organized. Land faster.
            </span>
            <h2 className="text-3xl xl:text-4xl font-bold tracking-tight leading-tight">
              Every application.{' '}
              <span className="text-indigo-200">One clear pipeline.</span>
            </h2>
            <p className="mt-2.5 text-sm xl:text-[15px] text-indigo-100/90 leading-relaxed max-w-lg">
              Track companies, salaries, interview rounds, and follow-ups in a fast,
              distraction-free dashboard built for your job search.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {FEATURES.map(({ icon: Icon, title: featTitle, desc, delay }) => (
              <div
                key={featTitle}
                style={{ animationDelay: delay }}
                className="animate-fade-up flex flex-col gap-2 p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 hover:bg-white/15 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-white">{featTitle}</p>
                  <p className="text-[11px] text-indigo-200 leading-snug mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Custom Inline SVG Pipeline & Analytics Preview */}
          <AuthHeroIllustration />
        </div>

        {/* Footer note */}
        <p className="relative z-10 text-xs text-indigo-200/80 shrink-0">
          Built with React, Node.js, Express, MongoDB Atlas &amp; CodeZero
        </p>
      </aside>

      {/* Right Form Panel */}
      <main className="lg:col-span-6 xl:col-span-5 relative overflow-y-auto bg-dashboard-grid flex items-center justify-center p-5 sm:p-8">
        {/* Top-right Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          title={darkMode ? 'Light mode' : 'Dark mode'}
          className="absolute top-5 right-5 z-20 p-2.5 rounded-xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shadow-xs transition-all cursor-pointer active:scale-95"
        >
          {darkMode ? (
            <Sun className="w-4.5 h-4.5 text-amber-400" />
          ) : (
            <Moon className="w-4.5 h-4.5" />
          )}
        </button>

        {/* Subtle background glow for mobile/right side */}
        <div className="pointer-events-none absolute -top-24 -left-24 w-64 h-64 rounded-full bg-indigo-300/25 dark:bg-indigo-600/20 blur-3xl animate-float-slow lg:hidden" />

        <div className="relative z-10 w-full max-w-md animate-modal-in">
          {/* Mobile Brand Header */}
          <div className="flex flex-col items-center text-center mb-7">
            <div className="lg:hidden relative w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md mb-3">
              <Briefcase className="w-6 h-6" />
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-white dark:ring-slate-950" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {title}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">{subtitle}</p>
          </div>

          <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl shadow-lg shadow-slate-200/60 dark:shadow-black/30 border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AuthLayout;

