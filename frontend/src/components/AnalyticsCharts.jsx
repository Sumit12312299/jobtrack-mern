import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, PieChart as PieChartIcon } from 'lucide-react';

const STATUS_COLORS = {
  Applied: '#3b82f6',
  Interview: '#f59e0b',
  Selected: '#10b981',
  Rejected: '#f43f5e',
};

const AnalyticsCharts = ({ stats, applications, isFiltered = false, filterLabel = '' }) => {
  const statusData = useMemo(
    () =>
      ['Applied', 'Interview', 'Selected', 'Rejected']
        .map((status) => ({
          name: status,
          value: stats[status] || 0,
          color: STATUS_COLORS[status],
        }))
        .filter((item) => item.value > 0),
    [stats]
  );

  const monthlyData = useMemo(() => {
    const counts = new Map();
    for (const app of applications) {
      if (!app.appliedDate) continue;
      const date = new Date(app.appliedDate);
      if (Number.isNaN(date.getTime())) continue;
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const label = date.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
      const existing = counts.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(key, { key, month: label, count: 1 });
      }
    }
    return Array.from(counts.values())
      .sort((a, b) => a.key.localeCompare(b.key))
      .slice(-6);
  }, [applications]);

  if (!stats.total) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Status Breakdown Donut Chart */}
      <div
        style={{ animationDelay: '220ms' }}
        className="animate-fade-up bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs transition-shadow duration-200 hover:shadow-md"
      >
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <PieChartIcon className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Status Breakdown</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Distribution across pipeline stages</p>
          </div>
        </div>

        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={52}
                outerRadius={80}
                paddingAngle={3}
              >
                {statusData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: '10px',
                  border: '1px solid #e2e8f0',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Applications Over Time Bar Chart */}
      <div
        style={{ animationDelay: '300ms' }}
        className="animate-fade-up bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs transition-shadow duration-200 hover:shadow-md"
      >
        <div className="flex items-start justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Applications by Month</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isFiltered ? 'Reflecting active search / status filter' : 'All applications (up to last 6 months)'}
              </p>
            </div>
          </div>
          {isFiltered && (
            <span className="shrink-0 px-2 py-0.5 rounded-full text-[11px] font-medium bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200">
              {filterLabel || 'Filtered view'}
            </span>
          )}
        </div>

        <div className="h-56">
          {monthlyData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-slate-400">
              No dated applications in current view
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: '#64748b' }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="count"
                  name="Applications"
                  fill="#6366f1"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={44}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsCharts;

