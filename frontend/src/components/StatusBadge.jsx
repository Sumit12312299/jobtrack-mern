const STATUS_STYLES = {
  Applied: 'bg-blue-50 text-blue-700 ring-blue-200',
  Interview: 'bg-amber-50 text-amber-700 ring-amber-200',
  Selected: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 ring-rose-200',
};

const STATUS_DOTS = {
  Applied: 'bg-blue-500',
  Interview: 'bg-amber-500',
  Selected: 'bg-emerald-500',
  Rejected: 'bg-rose-500',
};

const StatusBadge = ({ status }) => {
  const style = STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 ring-slate-200';
  const dot = STATUS_DOTS[status] || 'bg-slate-500';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ring-1 ring-inset ${style}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {status}
    </span>
  );
};

export default StatusBadge;

