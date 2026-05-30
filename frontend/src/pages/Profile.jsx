import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  HiUser,
  HiEnvelope,
  HiShieldCheck,
  HiDocumentText,
  HiChartBar,
  HiCalendarDays,
  HiArrowRightOnRectangle,
} from 'react-icons/hi2';

import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Loader from '../components/ui/Loader';

import { fetchDashboardStats } from '../store/analysisSlice';
import { fetchResumeHistory } from '../store/resumeSlice';
import { logoutUser } from '../store/authSlice';

// ---------------------------------------------------------------------------
// Profile Page
// ---------------------------------------------------------------------------
export default function Profile() {
  const dispatch = useDispatch();

  const { user, token } = useSelector((s) => s.auth);
  const { dashboardStats, isLoading: statsLoading } = useSelector(
    (s) => s.analysis,
  );
  const { resumes } = useSelector((s) => s.resume);

  // Fetch stats on mount
  useEffect(() => {
    dispatch(fetchDashboardStats());
    dispatch(fetchResumeHistory());
  }, [dispatch]);

  // User initials for avatar
  const initials = useMemo(() => {
    if (!user?.name) return '?';
    return user.name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }, [user]);

  // Detect provider
  const isGoogleAuth = useMemo(() => {
    // Heuristic: if user was set via OAuth redirect or has a Google-like structure
    return user?.provider?.toLowerCase() === 'google' || !!user?.googleId || !!user?.providerId;
  }, [user]);

  const handleLogout = () => {
    dispatch(logoutUser());
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card>
          <div className="flex flex-col items-center gap-4 py-8 px-6">
            <HiUser className="h-12 w-12 text-gray-600" />
            <p className="text-gray-400 font-medium">Not logged in</p>
            <p className="text-sm text-gray-500">
              Please log in to view your profile.
            </p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      {/* ── Profile Card ───────────────────────────────────────── */}
      <Card gradient className="animate-slideUp">
        <div className="flex flex-col items-center gap-5 py-6">
          {/* Avatar */}
          <div className="relative">
            <div className="flex items-center justify-center h-24 w-24 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 shadow-lg shadow-blue-500/20">
              <span className="text-3xl font-bold text-white">{initials}</span>
            </div>
            <div className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-emerald-500 border-2 border-gray-900 flex items-center justify-center">
              <HiShieldCheck className="h-3.5 w-3.5 text-white" />
            </div>
          </div>

          {/* Name & Email */}
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-100">
              {user.name || 'User'}
            </h2>
            <p className="text-sm text-gray-400 mt-1">{user.email}</p>
          </div>

          {/* Provider badge */}
          <Badge variant={isGoogleAuth ? 'blue' : 'purple'}>
            {isGoogleAuth ? '🔗 Google Account' : '🔒 Local Account'}
          </Badge>
        </div>
      </Card>

      {/* ── Account Information ────────────────────────────────── */}
      <Card gradient className="animate-slideUp" style={{ animationDelay: '80ms' }}>
        <h3 className="text-base font-semibold text-gray-200 mb-5">
          Account Information
        </h3>
        <div className="space-y-4">
          <InfoRow
            icon={HiUser}
            label="Full Name"
            value={user.name || 'Not set'}
          />
          <InfoRow
            icon={HiEnvelope}
            label="Email"
            value={user.email}
          />
          <InfoRow
            icon={HiShieldCheck}
            label="Auth Provider"
            value={isGoogleAuth ? 'Google OAuth' : 'Email & Password'}
          />
          <InfoRow
            icon={HiCalendarDays}
            label="Member Since"
            value={user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            }) : 'N/A'}
          />
        </div>
      </Card>

      {/* ── Statistics ─────────────────────────────────────────── */}
      <Card gradient className="animate-slideUp" style={{ animationDelay: '160ms' }}>
        <h3 className="text-base font-semibold text-gray-200 mb-5">
          Your Statistics
        </h3>

        {statsLoading && !dashboardStats ? (
          <div className="flex justify-center py-6">
            <Loader />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <StatTile
              icon={HiDocumentText}
              label="Total Resumes"
              value={dashboardStats?.totalResumes ?? resumes?.length ?? 0}
              accent="bg-blue-500/15 text-blue-400"
            />
            <StatTile
              icon={HiChartBar}
              label="Average ATS Score"
              value={
                dashboardStats?.averageAtsScore != null
                  ? `${Math.round(dashboardStats.averageAtsScore)}%`
                  : '--'
              }
              accent="bg-cyan-500/15 text-cyan-400"
            />
          </div>
        )}
      </Card>

      {/* ── Logout ─────────────────────────────────────────────── */}
      <div className="flex justify-center pt-2 animate-slideUp" style={{ animationDelay: '240ms' }}>
        <Button
          variant="danger"
          onClick={handleLogout}
          icon={<HiArrowRightOnRectangle className="h-4 w-4" />}
        >
          Sign Out
        </Button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-4 p-3 rounded-xl bg-white/[0.02]">
      <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-white/[0.06] shrink-0">
        <Icon className="h-4.5 w-4.5 text-gray-400" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-sm text-gray-200 font-medium truncate">{value}</p>
      </div>
    </div>
  );
}

function StatTile({ icon: Icon, label, value, accent }) {
  return (
    <div className="flex items-center gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/[0.04]">
      <div className={`flex items-center justify-center h-11 w-11 rounded-xl ${accent} shrink-0`}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-xl font-bold text-gray-100">{value}</p>
        <p className="text-xs text-gray-500 mt-0.5">{label}</p>
      </div>
    </div>
  );
}
