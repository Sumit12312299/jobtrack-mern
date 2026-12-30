import { Briefcase, CalendarClock, CheckCircle2, Send, XCircle } from 'lucide-react';
import CountUp from './CountUp';

const cards = [
  {
    key: 'total',
    label: 'Total Applications',
    icon: Briefcase,
    iconBg: 'bg-indigo-50 text-indigo-600',
    accent: 'hover:border-indigo-300',
    filterValue: 'All',
  },
  {
    key: 'Applied',
    label: 'Applied',
    icon: Send,
    iconBg: 'bg-blue-50 text-blue-600',
    accent: 'hover:border-blue-300',
    filterValue: 'Applied',
  },
  {
    key: 'Interview',
    label: 'Interview',
    icon: CalendarClock,
    iconBg: 'bg-amber-50 text-amber-600',
    accent: 'hover:border-amber-300',
    filterValue: 'Interview',
  },
  {
    key: 'Selected',
    label: 'Selected',
    icon: CheckCircle2,
    iconBg: 'bg-emerald-50 text-emerald-600',
    accent: 'hover:border-emerald-300',
    filterValue: 'Selected',
  },
  {
    key: 'Rejected',
    label: 'Rejected',
    icon: XCircle,
    iconBg: 'bg-rose-50 text-rose-600',
    accent: 'hover:border-rose-300',
    filterValue: 'Rejected',
  },
];

const StatsCards = ({ stats, activeStatus, onSelectStatus }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
      {cards.map(({ key, label, icon: Icon, iconBg, accent, filterValue }, index) => {
        const isActive = activeStatus === filterValue;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onSelectStatus(filterValue)}
            style={{ animationDelay: `${index * 60}ms` }}
            className={`animate-fade-up text-left p-4 rounded-2xl bg-white dark:bg-slate-900 border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] shadow-xs cursor-pointer ${
              isActive
                ? 'border-indigo-500 ring-2 ring-indigo-500/15'
                : `border-slate-200 dark:border-slate-800 ${accent}`
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-transform duration-200 ${iconBg}`}>
                <Icon className="w-4.5 h-4.5" />
              </div>
              <span className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                <CountUp value={stats[key] ?? 0} />
              </span>
            </div>
            <p className="mt-3 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400 truncate">
              {label}
            </p>
          </button>
        );
      })}
    </div>
  );
};

export default StatsCards;

