import { useCallback, useEffect, useState } from 'react';
import {
  Briefcase,
  Calendar,
  Download,
  ExternalLink,
  IndianRupee,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import StatsCards from '../components/StatsCards';
import AnalyticsCharts from '../components/AnalyticsCharts';
import StatusBadge from '../components/StatusBadge';
import ApplicationModal from '../components/ApplicationModal';
import ConfirmModal from '../components/ConfirmModal';

const STATUS_FILTERS = ['All', 'Applied', 'Interview', 'Selected', 'Rejected'];

const STATUS_SELECT_STYLES = {
  Applied:
    'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30',
  Interview:
    'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  Selected:
    'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  Rejected:
    'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
};

const AVATAR_PALETTE = [
  'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300',
  'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300',
  'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
  'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
  'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
];

const getCompanyAvatarClass = (name = '') => {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
};

const getCompanyInitial = (name = '') => (name.trim()[0] || '?').toUpperCase();

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const Dashboard = () => {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    Applied: 0,
    Interview: 0,
    Selected: 0,
    Rejected: 0,
  });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await api.get('/applications/stats');
      setStats(data);
    } catch {
      // Non-blocking
    }
  }, []);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (statusFilter !== 'All') params.status = statusFilter;
      if (sortBy) params.sort = sortBy;

      const { data } = await api.get('/applications', { params });
      setApplications(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load job applications.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, sortBy]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchApplications();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchApplications]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleOpenAdd = () => {
    setEditingApp(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (app) => {
    setEditingApp(app);
    setModalOpen(true);
  };

  const handleSave = async (formData) => {
    setSaving(true);
    try {
      if (editingApp) {
        await api.put(`/applications/${editingApp._id}`, formData);
        toast.success('Application updated successfully');
      } else {
        await api.post('/applications', formData);
        toast.success('Application added successfully');
      }
      setModalOpen(false);
      setEditingApp(null);
      await Promise.all([fetchApplications(), fetchStats()]);
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatusChange = async (app, newStatus) => {
    try {
      await api.put(`/applications/${app._id}`, { status: newStatus });
      toast.success(`Status updated to ${newStatus}`);
      await Promise.all([fetchApplications(), fetchStats()]);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update status.';
      setError(msg);
      toast.error(msg);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/applications/${deleteTarget._id}`);
      toast.success('Application deleted');
      setDeleteTarget(null);
      await Promise.all([fetchApplications(), fetchStats()]);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to delete application.';
      setError(msg);
      toast.error(msg);
    } finally {
      setDeleting(false);
    }
  };

  const downloadCsv = () => {
    if (!applications.length) {
      toast.error('No applications to export');
      return;
    }
    const headers = [
      'Company',
      'Role',
      'Status',
      'Applied Date',
      'Salary',
      'Location',
      'Job URL',
      'Notes',
    ];
    const rows = applications.map((app) => [
      app.company || '',
      app.role || '',
      app.status || '',
      app.appliedDate ? formatDate(app.appliedDate) : '—',
      app.salary || '',
      app.location || '',
      app.jobUrl || '',
      app.notes || '',
    ]);
    const csvContent = [
      headers.join(','),
      ...rows.map((row) =>
        row
          .map((cell) => {
            const str = String(cell);
            if (str.includes(',') || str.includes('"') || str.includes('\n')) {
              return `"${str.replace(/"/g, '""')}"`;
            }
            return str;
          })
          .join(',')
      ),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `job-applications-${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`Exported ${applications.length} application${applications.length === 1 ? '' : 's'} to CSV`);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 bg-dashboard-grid transition-colors duration-200">
      <Navbar applications={applications} onSelectFollowUp={handleOpenEdit} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Header Row */}
        <div className="animate-fade-up flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Track, search, and update all your job applications in one place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={downloadCsv}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 shadow-xs transition-all duration-150 hover:-translate-y-0.5 active:scale-[0.97] cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
            <button
              onClick={handleOpenAdd}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.97] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Application
            </button>
          </div>
        </div>

        {/* Statistics Cards */}
        <StatsCards
          stats={stats}
          activeStatus={statusFilter}
          onSelectStatus={setStatusFilter}
        />

        {/* Analytics Charts */}
        <AnalyticsCharts
          stats={stats}
          applications={applications}
          isFiltered={Boolean(search.trim()) || statusFilter !== 'All'}
          filterLabel={
            statusFilter !== 'All' && search.trim()
              ? `${statusFilter} · Filtered`
              : statusFilter !== 'All'
                ? `Filtered: ${statusFilter}`
                : 'Filtered view'
          }
        />

        {/* Search & Filter Toolbar */}
        <div
          style={{ animationDelay: '340ms' }}
          className="animate-fade-up bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex flex-col md:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by company, role, or location..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="flex-1 sm:flex-none px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              {STATUS_FILTERS.map((s) => (
                <option key={s} value={s}>
                  {s === 'All' ? 'All Statuses' : s}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort applications"
              className="flex-1 sm:flex-none px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="company">Company (A–Z)</option>
            </select>
          </div>
        </div>

        {/* Error banner */}
        {error && (
          <div className="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
            {error}
          </div>
        )}

        {/* Applications List */}
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden divide-y divide-slate-100">
            {[0, 1, 2, 3].map((row) => (
              <div key={row} className="p-5 flex items-center justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-40 rounded-md animate-shimmer" />
                  <div className="h-3 w-28 rounded-md animate-shimmer" />
                </div>
                <div className="hidden sm:block h-4 w-20 rounded-md animate-shimmer" />
                <div className="hidden sm:block h-4 w-24 rounded-md animate-shimmer" />
                <div className="h-7 w-24 rounded-full animate-shimmer" />
              </div>
            ))}
          </div>
        ) : applications.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 border-dashed p-12 flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
              <Briefcase className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">No applications found</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm">
              {search || statusFilter !== 'All'
                ? 'Try adjusting your search query or status filter.'
                : 'Start tracking your job hunt by adding your first application.'}
            </p>
            {!search && statusFilter === 'All' && (
              <button
                onClick={handleOpenAdd}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add First Application
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="animate-fade-up hidden md:block bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <th className="py-3.5 px-5">Company &amp; Role</th>
                      <th className="py-3.5 px-5">Salary</th>
                      <th className="py-3.5 px-5">Applied Date</th>
                      <th className="py-3.5 px-5">Status</th>
                      <th className="py-3.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {applications.map((app) => (
                      <tr key={app._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-4 px-5">
                          <div className="flex items-start gap-3">
                            <span
                              className={`w-9 h-9 rounded-xl text-sm font-bold flex items-center justify-center shrink-0 mt-0.5 ${getCompanyAvatarClass(app.company)}`}
                            >
                              {getCompanyInitial(app.company)}
                            </span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-slate-900 dark:text-white">{app.company}</span>
                                {app.jobUrl && (
                                  <a
                                    href={app.jobUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                                    title="Open job posting"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                  </a>
                                )}
                              </div>
                              <div className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">{app.role}</div>
                              {app.location && (
                                <div className="inline-flex items-center gap-1 text-xs text-slate-400 mt-1">
                                  <MapPin className="w-3 h-3" />
                                  {app.location}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-5 text-sm text-slate-700 dark:text-slate-300">
                          {app.salary || <span className="text-slate-400">—</span>}
                        </td>
                        <td className="py-4 px-5 text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {formatDate(app.appliedDate)}
                        </td>
                        <td className="py-4 px-5">
                          <select
                            value={app.status}
                            onChange={(e) => handleQuickStatusChange(app, e.target.value)}
                            aria-label={`Change status for ${app.company}`}
                            className={`text-xs font-semibold rounded-full px-3 py-1 border focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer transition-colors ${STATUS_SELECT_STYLES[app.status] || 'bg-slate-100 text-slate-700 border-slate-200'}`}
                          >
                            {['Applied', 'Interview', 'Selected', 'Rejected'].map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-4 px-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => handleOpenEdit(app)}
                              className="p-2 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
                              title="Edit"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeleteTarget(app)}
                              className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Cards */}
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {applications.map((app) => (
                <div
                  key={app._id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-xl text-sm font-bold flex items-center justify-center shrink-0 ${getCompanyAvatarClass(app.company)}`}
                      >
                        {getCompanyInitial(app.company)}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-semibold text-slate-900 dark:text-white truncate">{app.company}</h3>
                          {app.jobUrl && (
                            <a
                              href={app.jobUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 shrink-0"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-300 truncate">{app.role}</p>
                      </div>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    {app.salary && (
                      <span className="inline-flex items-center gap-1">
                        <IndianRupee className="w-3 h-3" />
                        {app.salary}
                      </span>
                    )}
                    {app.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {app.location}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatDate(app.appliedDate)}
                    </span>
                  </div>

                  {app.notes && (
                    <p className="text-xs text-slate-500 bg-slate-50 rounded-lg px-3 py-2 line-clamp-2">
                      {app.notes}
                    </p>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-100">
                    <button
                      onClick={() => handleOpenEdit(app)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      onClick={() => setDeleteTarget(app)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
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

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Application"
        message={
          deleteTarget
            ? `Are you sure you want to remove "${deleteTarget.role}" at ${deleteTarget.company}?`
            : ''
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
};

export default Dashboard;

