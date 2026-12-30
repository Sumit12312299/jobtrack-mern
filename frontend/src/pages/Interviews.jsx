import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  CalendarClock,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  Pencil,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import StatusBadge from '../components/StatusBadge';
import ApplicationModal from '../components/ApplicationModal';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const STATUS_DOT = {
  Applied: 'bg-blue-500',
  Interview: 'bg-amber-500',
  Selected: 'bg-emerald-500',
  Rejected: 'bg-rose-500',
};

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const daysSince = (dateStr) => {
  if (!dateStr) return 0;
  const diffMs = Date.now() - new Date(dateStr).getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
};

const toDateKey = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const buildFollowUpEmail = (app, userName) => {
  const sender = userName || 'Your Name';
  return `Subject: Following up on my application for ${app.role} at ${app.company}

Hi Hiring Team,

I hope you are doing well. I applied for the ${app.role} position at ${app.company} on ${formatDate(app.appliedDate)}, and I wanted to briefly follow up on the status of my application.

I remain very excited about the opportunity to contribute to ${app.company} and would be happy to share any additional details or schedule a conversation at your convenience.

Thank you for your time and consideration.

Best regards,
${sender}`;
};

const Interviews = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDayKey, setSelectedDayKey] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const [editingApp, setEditingApp] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/applications');
      setApplications(data);
    } catch {
      toast.error('Failed to load schedule data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const interviews = useMemo(
    () =>
      applications
        .filter((app) => app.status === 'Interview')
        .sort((a, b) => new Date(b.appliedDate) - new Date(a.appliedDate)),
    [applications]
  );

  const followUps = useMemo(
    () =>
      applications
        .filter((app) => app.status === 'Applied' && daysSince(app.appliedDate) >= 7)
        .map((app) => ({ ...app, daysAgo: daysSince(app.appliedDate) }))
        .sort((a, b) => b.daysAgo - a.daysAgo),
    [applications]
  );

  const eventsByDate = useMemo(() => {
    const map = new Map();
    for (const app of applications) {
      if (!app.appliedDate) continue;
      const key = toDateKey(app.appliedDate);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(app);
    }
    return map;
  }, [applications]);

  // Build calendar grid cells
  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < firstDayIndex; i += 1) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(year, month, day);
      const key = toDateKey(date);
      cells.push({
        day,
        key,
        events: eventsByDate.get(key) || [],
        isToday: key === toDateKey(new Date()),
      });
    }
    return cells;
  }, [currentMonth, eventsByDate]);

  const selectedDayEvents = selectedDayKey ? eventsByDate.get(selectedDayKey) || [] : [];

  const handlePrevMonth = () => {
    setSelectedDayKey(null);
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setSelectedDayKey(null);
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleToday = () => {
    const now = new Date();
    setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDayKey(toDateKey(now));
  };

  const handleCopyEmail = async (app) => {
    const emailText = buildFollowUpEmail(app, user?.name);
    try {
      await navigator.clipboard.writeText(emailText);
      setCopiedId(app._id);
      toast.success(`Follow-up email copied for ${app.company}!`);
      setTimeout(() => setCopiedId((prev) => (prev === app._id ? null : prev)), 2000);
    } catch {
      toast.error('Unable to copy email. Please try again.');
    }
  };

  const handleMoveToInterview = async (app) => {
    try {
      await api.put(`/applications/${app._id}`, { status: 'Interview' });
      toast.success(`${app.company} moved to Interview!`);
      await fetchApplications();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleOpenEdit = (app) => {
    setEditingApp(app);
    setModalOpen(true);
  };

  const handleSave = async (formData) => {
    setSaving(true);
    try {
      await api.put(`/applications/${editingApp._id}`, formData);
      toast.success('Application updated successfully');
      setModalOpen(false);
      setEditingApp(null);
      await fetchApplications();
    } finally {
      setSaving(false);
    }
  };

  const monthLabel = currentMonth.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 bg-dashboard-grid transition-colors duration-200">
      <Navbar applications={applications} onSelectFollowUp={handleOpenEdit} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Header */}
        <div className="animate-fade-up flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Interviews &amp; Follow-ups
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Track interview stages, view your application calendar, and send timely follow-ups.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300 ring-1 ring-inset ring-amber-200 dark:ring-amber-500/30">
              <CalendarClock className="w-3.5 h-3.5" />
              {interviews.length} Interview{interviews.length === 1 ? '' : 's'}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300 ring-1 ring-inset ring-rose-200 dark:ring-rose-500/30">
              <Clock className="w-3.5 h-3.5" />
              {followUps.length} Follow-up{followUps.length === 1 ? '' : 's'} Due
            </span>
          </div>
        </div>

        {/* Main 2-column grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Monthly Calendar Card */}
          <section
            style={{ animationDelay: '80ms' }}
            className="animate-fade-up lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-5"
          >
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <CalendarIcon className="w-4 h-4" />
                </div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  {monthLabel}
                </h3>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleToday}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  aria-label="Previous month"
                  className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  aria-label="Next month"
                  className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Weekday Header */}
            <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 py-1"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Days */}
            <div className="grid grid-cols-7 gap-1.5">
              {calendarDays.map((cell, idx) => {
                if (!cell) {
                  return <div key={`empty-${idx}`} className="h-14 sm:h-16 rounded-xl" />;
                }
                const isSelected = selectedDayKey === cell.key;
                const hasEvents = cell.events.length > 0;
                return (
                  <button
                    key={cell.key}
                    type="button"
                    onClick={() => setSelectedDayKey(cell.key)}
                    className={`h-14 sm:h-16 rounded-xl p-1.5 flex flex-col items-start justify-between border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-500/15 ring-2 ring-indigo-500/15'
                        : cell.isToday
                          ? 'border-blue-300 dark:border-blue-500/50 bg-blue-50/40 dark:bg-blue-500/10'
                          : 'border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <span
                      className={`text-xs font-semibold leading-none ${
                        cell.isToday
                          ? 'text-[#0b63e5] dark:text-blue-400'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {cell.day}
                    </span>
                    {hasEvents && (
                      <div className="flex flex-wrap items-center gap-1">
                        {cell.events.slice(0, 3).map((ev) => (
                          <span
                            key={ev._id}
                            className={`w-2 h-2 rounded-full ${STATUS_DOT[ev.status] || 'bg-slate-400'}`}
                            title={`${ev.company} (${ev.status})`}
                          />
                        ))}
                        {cell.events.length > 3 && (
                          <span className="text-[9px] font-bold text-slate-500">
                            +{cell.events.length - 3}
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
              {Object.entries(STATUS_DOT).map(([status, colorClass]) => (
                <span key={status} className="inline-flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${colorClass}`} />
                  {status}
                </span>
              ))}
            </div>

            {/* Selected Day Details */}
            {selectedDayKey && (
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                  {formatDate(selectedDayKey)} — {selectedDayEvents.length}{' '}
                  {selectedDayEvents.length === 1 ? 'Application' : 'Applications'}
                </p>
                {selectedDayEvents.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    No applications logged on this date.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {selectedDayEvents.map((app) => (
                      <div
                        key={app._id}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {app.company}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {app.role}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <StatusBadge status={app.status} />
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(app)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/15 cursor-pointer"
                            title="Edit"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Right Column: Pending Follow-ups + Upcoming Interviews */}
          <div className="lg:col-span-5 space-y-6">
            {/* Pending Follow-ups Card */}
            <section
              style={{ animationDelay: '160ms' }}
              className="animate-fade-up bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-5"
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Pending Follow-ups
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Applied 7+ days ago
                    </p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
                  {followUps.length}
                </span>
              </div>

              {loading ? (
                <div className="space-y-2.5">
                  <div className="h-20 rounded-xl animate-shimmer" />
                </div>
              ) : followUps.length === 0 ? (
                <div className="text-center py-6 px-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-dashed border-slate-200 dark:border-slate-700">
                  <Sparkles className="w-5 h-5 text-emerald-500 mx-auto mb-1.5" />
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                    All caught up!
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    No applications waiting for follow-up.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {followUps.map((app) => {
                    const isCopied = copiedId === app._id;
                    return (
                      <div
                        key={app._id}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                              {app.company}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              {app.role}
                            </p>
                          </div>
                          <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                            <Clock className="w-3 h-3" />
                            {app.daysAgo}d ago
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleCopyEmail(app)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer active:scale-[0.97] ${
                              isCopied
                                ? 'bg-emerald-600 text-white'
                                : 'bg-[#0b63e5] hover:bg-[#0953c4] text-white shadow-xs'
                            }`}
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                Copied Email!
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                Copy Follow-up Email
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleMoveToInterview(app)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                          >
                            Move to Interview
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Active Interviews Timeline */}
            <section
              style={{ animationDelay: '240ms' }}
              className="animate-fade-up bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-5"
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                    <CalendarClock className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Active Interviews
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Companies in interview stage
                    </p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                  {interviews.length}
                </span>
              </div>

              {loading ? (
                <div className="space-y-2.5">
                  <div className="h-20 rounded-xl animate-shimmer" />
                </div>
              ) : interviews.length === 0 ? (
                <div className="text-center py-6 px-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-dashed border-slate-200 dark:border-slate-700">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                    No active interviews yet
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Update an application status to Interview to track it here.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {interviews.map((app) => (
                    <div
                      key={app._id}
                      className="relative pl-4 border-l-2 border-amber-400 dark:border-amber-500/70 py-1"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                              {app.company}
                            </p>
                            {app.jobUrl && (
                              <a
                                href={app.jobUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-slate-400 hover:text-indigo-600 shrink-0"
                                title="Open job posting"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                            {app.role}
                          </p>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                            <span>Applied {formatDate(app.appliedDate)}</span>
                            {app.location && (
                              <span className="inline-flex items-center gap-0.5">
                                <MapPin className="w-3 h-3" />
                                {app.location}
                              </span>
                            )}
                          </div>
                          {app.notes && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2">
                              {app.notes}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(app)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/15 shrink-0 cursor-pointer"
                          title="Edit notes / status"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-xs text-slate-400 dark:text-slate-500">
        JobTrack · Built with MERN Stack &amp; CodeZero
      </footer>

      <ApplicationModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingApp(null);
        }}
        onSave={handleSave}
        initialData={editingApp}
        saving={saving}
      />
    </div>
  );
};

export default Interviews;
