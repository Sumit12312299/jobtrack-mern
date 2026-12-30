import {
  ArrowRight,
  Briefcase,
  Calendar,
  Moon,
  Sun,
  Trophy,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const AuthLayout = ({ title, subtitle, children }) => {
  const { darkMode, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden relative bg-[#f4f8ff] dark:bg-slate-950 transition-colors duration-200 flex items-center">
      {/* Subtle decorative pale blue blobs */}
      <div className="pointer-events-none absolute -top-28 left-[42%] w-80 h-80 rounded-full bg-blue-200/45 dark:bg-blue-900/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-20 w-96 h-96 rounded-full bg-sky-200/45 dark:bg-indigo-900/20 blur-3xl" />

      {/* Top-right Theme Toggle */}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        title={darkMode ? 'Light mode' : 'Dark mode'}
        className="absolute top-4 right-4 z-30 p-2.5 rounded-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 shadow-sm transition-all cursor-pointer active:scale-95"
      >
        {darkMode ? (
          <Sun className="w-4.5 h-4.5 text-amber-400" />
        ) : (
          <Moon className="w-4.5 h-4.5" />
        )}
      </button>

      <div className="relative z-10 w-full px-6 sm:px-10 lg:px-12 xl:px-16 py-5 lg:py-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-4 items-center lg:h-full">
        {/* Left Hero Column (Desktop) */}
        <section className="hidden lg:flex lg:col-span-7 xl:col-span-7 flex-col justify-between h-full py-1">
          {/* Brand Header */}
          <div className="flex items-center gap-3.5 animate-fade-up shrink-0">
            <div className="w-12 h-12 rounded-2xl bg-[#0b63e5] text-white flex items-center justify-center shadow-lg shadow-blue-500/25">
              <Briefcase className="w-6.5 h-6.5" />
            </div>
            <div>
              <div className="text-[28px] font-extrabold tracking-tight leading-none">
                <span className="text-slate-900 dark:text-white">Job</span>
                <span className="text-[#0b63e5]">Track</span>
              </div>
              <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mt-1">
                Track • Manage • Get Hired
              </p>
            </div>
          </div>

          {/* Illustration + Floating Stat Cards */}
          <div className="relative flex-1 flex items-center justify-start min-h-0 -my-2">
            <div className="relative w-full max-w-[660px] xl:max-w-[740px]">
              {/* Developer Illustration */}
              <img
                src="/auth-illustration.jpg"
                alt="Developer tracking job applications on a laptop"
                style={
                  darkMode
                    ? undefined
                    : {
                        WebkitMaskImage:
                          'radial-gradient(ellipse 88% 88% at 50% 55%, #000 72%, transparent 100%)',
                        maskImage:
                          'radial-gradient(ellipse 88% 88% at 50% 55%, #000 72%, transparent 100%)',
                      }
                }
                className={`w-full h-auto max-h-[500px] xl:max-h-[540px] object-contain mx-auto select-none transition-all ${
                  darkMode
                    ? 'rounded-3xl ring-1 ring-slate-700/60 shadow-2xl'
                    : 'mix-blend-multiply'
                }`}
              />

              {/* Floating Card 1: Job Applications */}
              <div
                style={{ animationDelay: '100ms' }}
                className="animate-fade-up hidden sm:flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur border border-blue-100 dark:border-slate-700 shadow-lg shadow-blue-900/10 absolute top-[12%] left-[1%] -rotate-6 hover:rotate-0 hover:scale-105 transition-transform duration-300"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-[#0b63e5] dark:text-blue-400 flex items-center justify-center shrink-0">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 leading-tight whitespace-nowrap">
                    Job Applications
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xl font-extrabold text-slate-900 dark:text-white leading-none">
                      12
                    </span>
                    <span className="w-4.5 h-4.5 rounded-full bg-blue-100 dark:bg-blue-500/20 text-[#0b63e5] dark:text-blue-400 flex items-center justify-center">
                      <ArrowRight className="w-2.5 h-2.5" />
                    </span>
                  </div>
                </div>
              </div>

              {/* Floating Card 2: Interviews */}
              <div
                style={{ animationDelay: '220ms' }}
                className="animate-fade-up hidden sm:flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur border border-blue-100 dark:border-slate-700 shadow-lg shadow-blue-900/10 absolute top-[3%] left-[38%] rotate-3 hover:rotate-0 hover:scale-105 transition-transform duration-300"
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-[#0b63e5] dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 leading-tight whitespace-nowrap">
                    Interviews
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xl font-extrabold text-slate-900 dark:text-white leading-none">
                      3
                    </span>
                    <span className="w-4.5 h-4.5 rounded-full bg-blue-100 dark:bg-blue-500/20 text-[#0b63e5] dark:text-blue-400 flex items-center justify-center">
                      <ArrowRight className="w-2.5 h-2.5" />
                    </span>
                  </div>
                </div>
              </div>

              {/* Floating Card 3: Offers */}
              <div
                style={{ animationDelay: '340ms' }}
                className="animate-fade-up hidden sm:flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur border border-amber-100 dark:border-slate-700 shadow-lg shadow-blue-900/10 absolute top-[17%] right-[2%] rotate-6 hover:rotate-0 hover:scale-105 transition-transform duration-300"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 leading-tight whitespace-nowrap">
                    Offers
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xl font-extrabold text-slate-900 dark:text-white leading-none">
                      1
                    </span>
                    <span className="w-4.5 h-4.5 rounded-full bg-blue-100 dark:bg-blue-500/20 text-[#0b63e5] dark:text-blue-400 flex items-center justify-center">
                      <ArrowRight className="w-2.5 h-2.5" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Tagline */}
          <div className="animate-fade-up shrink-0 pb-1" style={{ animationDelay: '160ms' }}>
            <h2 className="text-3xl xl:text-[42px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Your Career Journey,
              <br />
              Now{' '}
              <span className="relative inline-block text-[#0b63e5]">
                Organized!
                <svg
                  viewBox="0 0 180 12"
                  fill="none"
                  className="absolute -bottom-1 left-0 w-full h-3"
                  aria-hidden="true"
                >
                  <path
                    d="M3 8.5C48 2.5 128 2.5 177 8.5"
                    stroke="#38bdf8"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h2>
          </div>
        </section>

        {/* Right Form Column */}
        <main className="lg:col-span-5 xl:col-span-5 flex flex-col items-center lg:items-end justify-center w-full lg:pr-4 xl:pr-8">
          {/* Mobile Brand Header */}
          <div className="lg:hidden flex items-center gap-2.5 mb-5">
            <div className="w-10 h-10 rounded-xl bg-[#0b63e5] text-white flex items-center justify-center shadow-md shadow-blue-500/25">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-extrabold tracking-tight leading-none">
                <span className="text-slate-900 dark:text-white">Job</span>
                <span className="text-[#0b63e5]">Track</span>
              </div>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Track • Manage • Get Hired
              </p>
            </div>
          </div>

          <div className="w-full max-w-[440px] animate-modal-in bg-white dark:bg-slate-900 rounded-3xl shadow-xl shadow-blue-950/8 dark:shadow-black/40 border border-slate-200/70 dark:border-slate-800 p-7 sm:p-10">
            <div className="text-center mb-6">
              <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-slate-900 dark:text-white">
                {title}
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-snug">
                {subtitle}
              </p>
            </div>

            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AuthLayout;
