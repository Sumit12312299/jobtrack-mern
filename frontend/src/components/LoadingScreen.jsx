import Logo from './Logo';

const LoadingScreen = ({
  title = 'Signing you in...',
  subtitle = 'Preparing your JobTrack workspace',
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#f4f8ff]/90 dark:bg-slate-950/90 backdrop-blur-md animate-backdrop-in"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center text-center px-6 animate-modal-in">
        {/* Animated Logo with Soft Pulse Ring */}
        <div className="relative flex items-center justify-center mb-6">
          <span className="absolute w-24 h-24 rounded-3xl bg-[#0b63e5]/15 dark:bg-blue-500/20 animate-ping" />
          <span className="absolute w-20 h-20 rounded-2xl bg-[#0b63e5]/10 dark:bg-blue-500/15 animate-pulse" />
          <div className="relative shadow-xl shadow-blue-500/25 rounded-2xl">
            <Logo size={64} />
          </div>
        </div>

        {/* Brand Wordmark */}
        <div className="text-2xl font-extrabold tracking-tight leading-none mb-2">
          <span className="text-slate-900 dark:text-white">Job</span>
          <span className="text-[#0b63e5]">Track</span>
        </div>

        {/* Dynamic Status Text */}
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{title}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{subtitle}</p>

        {/* Smooth Sliding Progress Bar */}
        <div className="mt-5 w-52 h-1.5 rounded-full bg-blue-100 dark:bg-slate-800 overflow-hidden">
          <div className="h-full w-2/5 rounded-full bg-gradient-to-r from-[#0b63e5] via-sky-400 to-[#0b63e5] animate-progress-slide" />
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
