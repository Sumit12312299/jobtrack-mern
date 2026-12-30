import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Target,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import ConfirmModal from '../components/ConfirmModal';

const GOAL_PRESETS = [3, 5, 10, 15];

const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const Profile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    Applied: 0,
    Interview: 0,
    Selected: 0,
    Rejected: 0,
  });

  const goalStorageKey = `jobtrack_weekly_goal_${user?._id || 'default'}`;
  const [weeklyGoal, setWeeklyGoal] = useState(() => {
    const saved = Number(localStorage.getItem(goalStorageKey));
    return saved > 0 ? saved : 5;
  });

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // Delete account modal state
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const isDemoAccount = user?.email === 'demo@jobtrack.app';

  const fetchData = useCallback(async () => {
    try {
      const [appsRes, statsRes] = await Promise.all([
        api.get('/applications'),
        api.get('/applications/stats'),
      ]);
      setApplications(appsRes.data);
      setStats(statsRes.data);
    } catch {
      // Non-blocking
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Count applications submitted within the last 7 days
  const appliedThisWeek = useMemo(() => {
    const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return applications.filter((app) => {
      if (!app.appliedDate) return false;
      const t = new Date(app.appliedDate).getTime();
      return !Number.isNaN(t) && t >= cutoff;
    }).length;
  }, [applications]);

  const goalPercent = Math.min(100, Math.round((appliedThisWeek / weeklyGoal) * 100));

  const handleUpdateGoal = (value) => {
    const num = Math.max(1, Math.min(100, Number(value) || 1));
    setWeeklyGoal(num);
    localStorage.setItem(goalStorageKey, String(num));
    toast.success(`Weekly goal set to ${num} applications/week`);
  };

  const handleExportCsv = () => {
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
    link.href = url;
    link.download = `jobtrack-backup-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`Exported ${applications.length} applications`);
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (isDemoAccount) {
      toast.error('Password cannot be changed on the shared demo account');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters long');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    setSavingPassword(true);
    try {
      await api.put('/auth/password', { currentPassword, newPassword });
      toast.success('Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await api.delete('/auth/me');
      toast.success('Account deleted');
      setDeleteOpen(false);
      logout();
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete account');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 bg-dashboard-grid transition-colors duration-200">
      <Navbar applications={applications} />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Header */}
        <div className="animate-fade-up">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Profile &amp; Settings
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Manage your account details, weekly application goal, security, and data exports.
          </p>
        </div>

        {/* Profile Overview Card */}
        <section
          style={{ animationDelay: '60ms' }}
          className="animate-fade-up bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
        >
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#0b63e5] to-indigo-600 text-white text-xl font-extrabold flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
              {getInitials(user?.name)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {user?.name}
                </h3>
                {isDemoAccount && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300 ring-1 ring-inset ring-amber-200 dark:ring-amber-500/30">
                    Demo Account
                  </span>
                )}
              </div>
              <p className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                <Mail className="w-3.5 h-3.5" />
                {user?.email}
              </p>
              {user?.createdAt && (
                <p className="inline-flex items-center gap-1.5 text-xs text-slate-400 mt-1 block sm:ml-4">
                  <Calendar className="w-3.5 h-3.5" />
                  Member since {formatDate(user.createdAt)}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center sm:min-w-[240px]">
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
              <p className="text-lg font-bold text-slate-900 dark:text-white">{stats.total}</p>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Total</p>
            </div>
            <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10">
              <p className="text-lg font-bold text-amber-700 dark:text-amber-300">
                {stats.Interview}
              </p>
              <p className="text-[11px] font-medium text-amber-700/80 dark:text-amber-300/80">
                Interviews
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10">
              <p className="text-lg font-bold text-emerald-700 dark:text-emerald-300">
                {stats.Selected}
              </p>
              <p className="text-[11px] font-medium text-emerald-700/80 dark:text-emerald-300/80">
                Selected
              </p>
            </div>
          </div>
        </section>

        {/* Weekly Goal Card */}
        <section
          style={{ animationDelay: '120ms' }}
          className="animate-fade-up bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-[#0b63e5] dark:text-blue-400 flex items-center justify-center">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  Weekly Application Goal
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Stay consistent by tracking applications sent in the last 7 days.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {GOAL_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleUpdateGoal(preset)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                    weeklyGoal === preset
                      ? 'bg-[#0b63e5] border-[#0b63e5] text-white'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}
                >
                  {preset}/wk
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {appliedThisWeek} of {weeklyGoal} applications this week
              </span>
              <span
                className={`font-bold ${
                  goalPercent >= 100
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-[#0b63e5] dark:text-blue-400'
                }`}
              >
                {goalPercent}%
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${
                  goalPercent >= 100
                    ? 'bg-emerald-500'
                    : 'bg-gradient-to-r from-[#0b63e5] to-sky-400'
                }`}
                style={{ width: `${goalPercent}%` }}
              />
            </div>
            {goalPercent >= 100 && (
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 pt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Weekly goal achieved! Keep up the momentum.
              </p>
            )}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Change Password Card */}
          <section
            style={{ animationDelay: '180ms' }}
            className="animate-fade-up lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-6"
          >
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  Change Password
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Use a strong password with at least 6 characters.
                </p>
              </div>
            </div>

            {isDemoAccount && (
              <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-200 text-xs">
                Security actions are disabled for the shared Demo Account so everyone can explore it safely.
              </div>
            )}

            <form onSubmit={handlePasswordChange} className="space-y-3.5">
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPasswords ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Current Password"
                  disabled={isDemoAccount}
                  required
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-[#0b63e5]"
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type={showPasswords ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New Password"
                  disabled={isDemoAccount}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-[#0b63e5]"
                />
                <input
                  type={showPasswords ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm New Password"
                  disabled={isDemoAccount}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-[#0b63e5]"
                />
              </div>

              <button
                type="submit"
                disabled={savingPassword || isDemoAccount}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#0b63e5] hover:bg-[#0953c4] disabled:opacity-50 transition-all cursor-pointer"
              >
                {savingPassword && <Loader2 className="w-4 h-4 animate-spin" />}
                Update Password
              </button>
            </form>
          </section>

          {/* Data Export & Danger Zone */}
          <div className="lg:col-span-5 space-y-6">
            <section
              style={{ animationDelay: '220ms' }}
              className="animate-fade-up bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 space-y-3"
            >
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Export Your Data
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Download a complete CSV backup of all {stats.total} job applications stored in your account.
              </p>
              <button
                type="button"
                onClick={handleExportCsv}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Export All Applications (CSV)
              </button>
            </section>

            <section
              style={{ animationDelay: '260ms' }}
              className="animate-fade-up bg-white dark:bg-slate-900 rounded-2xl border border-rose-200 dark:border-rose-500/30 shadow-xs p-6 space-y-3"
            >
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
                <AlertTriangle className="w-4.5 h-4.5" />
                <h3 className="text-base font-semibold">Danger Zone</h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Permanently delete your account and all saved job applications. This action cannot be undone.
              </p>
              <button
                type="button"
                onClick={() => setDeleteOpen(true)}
                disabled={isDemoAccount}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-50 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                Delete Account
              </button>
            </section>
          </div>
        </div>
      </main>

      <footer className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-xs text-slate-400 dark:text-slate-500">
        JobTrack · Built with MERN Stack &amp; CodeZero
      </footer>

      <ConfirmModal
        isOpen={deleteOpen}
        title="Delete Account?"
        message="This will permanently remove your account and every job application you have saved. Are you sure?"
        onConfirm={handleDeleteAccount}
        onCancel={() => setDeleteOpen(false)}
        loading={deleting}
      />
    </div>
  );
};

export default Profile;
