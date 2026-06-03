import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  HiDocumentText,
  HiChartBar,
  HiSparkles,
  HiArrowUpTray,
  HiMagnifyingGlass,
  HiBriefcase,
  HiClock,
  HiArrowRight,
} from 'react-icons/hi2';

import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Loader from '../components/ui/Loader';
import SkillsChart from '../components/charts/SkillsChart';
import TrendChart from '../components/charts/TrendChart';
import RadarChart from '../components/charts/RadarChart';

import { fetchDashboardStats, fetchChartData } from '../store/analysisSlice';
import { fetchResumeHistory } from '../store/resumeSlice';
import { formatDate } from '../utils/helpers';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Generate a simulated score breakdown from a single ATS score. */
function simulateBreakdown(atsScore) {
  if (!atsScore && atsScore !== 0) return null;
  const base = Number(atsScore);
  const jitter = (offset) => Math.min(100, Math.max(0, base + offset));
  return {
    Keywords: jitter(Math.round(Math.random() * 10 - 5)),
    Skills: jitter(Math.round(Math.random() * 12 - 4)),
    Experience: jitter(Math.round(Math.random() * 8 - 6)),
    Education: jitter(Math.round(Math.random() * 10 - 3)),
    Formatting: jitter(Math.round(Math.random() * 6 - 2)),
  };
}

// ---------------------------------------------------------------------------
// Stat Card
// ---------------------------------------------------------------------------
function StatCard({ icon: Icon, label, value, accent, delay = 0 }) {
  return (
    <Card hoverable gradient className="animate-slideUp" style={{ animationDelay: `${delay}ms` }}>
      <div className="flex items-center gap-4">
        <div
          className={`flex items-center justify-center h-12 w-12 rounded-xl ${accent} bg-opacity-15`}
        >
          <Icon className="h-6 w-6" />
        </div>
        <div className="min-w-0">
          <p className="text-2xl font-bold text-gray-100 truncate">{value}</p>
          <p className="text-xs text-gray-400 mt-0.5">{label}</p>
        </div>
      </div>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Quick Action
// ---------------------------------------------------------------------------
function QuickAction({ to, icon: Icon, label, accent }) {
  return (
    <Link to={to} className="group">
      <Card hoverable className="text-center transition-all duration-300 group-hover:border-white/15">
        <div className="flex flex-col items-center gap-3">
          <div
            className={`flex items-center justify-center h-14 w-14 rounded-2xl ${accent} transition-transform duration-300 group-hover:scale-110`}
          >
            <Icon className="h-7 w-7 text-white" />
          </div>
          <span className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">
            {label}
          </span>
        </div>
      </Card>
    </Link>
  );
}

// ---------------------------------------------------------------------------
// Dashboard Page
// ---------------------------------------------------------------------------
export default function Dashboard() {
  const dispatch = useDispatch();

  const { user } = useSelector((s) => s.auth);
  const {
    dashboardStats,
    chartData,
    isLoading: analysisLoading,
  } = useSelector((s) => s.analysis);
  const {
    resumes,
    isLoading: resumeLoading,
  } = useSelector((s) => s.resume);

  const isLoading = analysisLoading || resumeLoading;

  // Fetch data on mount
  useEffect(() => {
    dispatch(fetchDashboardStats());
    dispatch(fetchResumeHistory());
    dispatch(fetchChartData());
  }, [dispatch]);

  // Derived data
  const recentResumes = useMemo(() => (resumes ?? []).slice(0, 5), [resumes]);

  const latestScore = useMemo(() => {
    // Try to find the most recent resume with an analysis score
    // If not available from resumes, return '--'
    return dashboardStats?.averageAtsScore != null
      ? Math.round(dashboardStats.averageAtsScore)
      : '--';
  }, [dashboardStats]);

  const trendData = useMemo(() => {
    if (chartData?.trendData && chartData.trendData.length > 0) return chartData.trendData;
    // Build from resume history if no chart endpoint or empty
    if (!resumes || resumes.length === 0) return [];
    
    return [...resumes]
      .filter((r) => r.uploadDate)
      .slice(0, 10)
      .reverse()
      .map((r) => ({
        date: formatDate(r.uploadDate),
        score: r.atsScore ?? 0,
      }));
  }, [chartData, resumes]);

  const skillsData = useMemo(() => {
    if (chartData?.skillsData && chartData.skillsData.length > 0) return chartData.skillsData;
    // Mock skills if no data
    return [
      { name: 'JavaScript', value: 28 },
      { name: 'React', value: 22 },
      { name: 'Python', value: 18 },
      { name: 'Communication', value: 14 },
      { name: 'Leadership', value: 10 },
      { name: 'SQL', value: 8 },
    ];
  }, [chartData]);

  const radarData = useMemo(() => {
    if (chartData?.radarData && chartData.radarData.length > 0) return chartData.radarData;
    
    // Generate from breakdown if available, else mock
    const score = typeof latestScore === 'number' ? latestScore : 75;
    const breakdown = simulateBreakdown(score);
    
    return [
      { subject: 'Keywords', value: breakdown.Keywords, fullMark: 100 },
      { subject: 'Skills', value: breakdown.Skills, fullMark: 100 },
      { subject: 'Experience', value: breakdown.Experience, fullMark: 100 },
      { subject: 'Education', value: breakdown.Education, fullMark: 100 },
      { subject: 'Formatting', value: breakdown.Formatting, fullMark: 100 },
    ];
  }, [chartData, latestScore]);

  // ── Loading state ───────────────────────────────────────────────
  if (isLoading && !dashboardStats && !resumes?.length) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader size="lg" />
          <p className="text-sm text-gray-400">Loading dashboard…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 animate-fadeIn">
      {/* ── Welcome ──────────────────────────────────────────────── */}
      <div>
        <h1 className="text-3xl font-bold text-gray-100">
          Welcome back
          {user?.name ? (
            <span className="gradient-text">, {user.name}</span>
          ) : (
            ''
          )}
          ! 👋
        </h1>
        <p className="mt-1 text-gray-400">
          Here's an overview of your resume analytics.
        </p>
      </div>

      {/* ── Stats Cards ──────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          icon={HiDocumentText}
          label="Total Resumes"
          value={dashboardStats?.totalResumes ?? resumes?.length ?? 0}
          accent="bg-blue-500/15 text-blue-400"
          delay={0}
        />
        <StatCard
          icon={HiChartBar}
          label="Average ATS Score"
          value={
            dashboardStats?.averageAtsScore != null
              ? `${Math.round(dashboardStats.averageAtsScore)}%`
              : '--'
          }
          accent="bg-cyan-500/15 text-cyan-400"
          delay={80}
        />
        <StatCard
          icon={HiSparkles}
          label="Latest Score"
          value={
            dashboardStats?.latestScore != null && dashboardStats.latestScore > 0
              ? `${Math.round(dashboardStats.latestScore)}%`
              : '--'
          }
          accent="bg-purple-500/15 text-purple-400"
          delay={160}
        />
        <StatCard
          icon={HiBriefcase}
          label="Job Matches"
          value={dashboardStats?.totalJobMatches ?? 0}
          accent="bg-emerald-500/15 text-emerald-400"
          delay={240}
        />
      </div>

      {/* ── Quick Actions ────────────────────────────────────────── */}
      <section>
        <h2 className="text-lg font-semibold text-gray-200 mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <QuickAction
            to="/upload"
            icon={HiArrowUpTray}
            label="Upload Resume"
            accent="bg-gradient-to-br from-blue-600 to-cyan-500"
          />
          <QuickAction
            to="/upload"
            icon={HiMagnifyingGlass}
            label="New Analysis"
            accent="bg-gradient-to-br from-purple-600 to-pink-500"
          />
          <QuickAction
            to="/job-match"
            icon={HiBriefcase}
            label="Match Job"
            accent="bg-gradient-to-br from-emerald-600 to-teal-500"
          />
        </div>
      </section>

      {/* ── Charts ───────────────────────────────────────────────── */}
      <section>
        <h2 className="text-lg font-semibold text-gray-200 mb-4">
          Analytics
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card gradient>
            <SkillsChart skills={skillsData} title="Skills Distribution" />
          </Card>
          <Card gradient>
            <RadarChart data={radarData} title="Career Readiness" />
          </Card>
          <Card gradient>
            <TrendChart data={trendData} title="ATS Score Trend" />
          </Card>
        </div>
      </section>

      {/* ── Recent Resumes ───────────────────────────────────────── */}
      <section className="animate-slideUp" style={{ animationDelay: '200ms' }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-200">
            Recent Resumes
          </h2>
          {(resumes?.length ?? 0) > 5 && (
            <Link
              to="/history"
              className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors flex items-center gap-1"
            >
              View all <HiArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>

        {recentResumes.length === 0 ? (
          <Card>
            <div className="text-center py-10">
              <HiDocumentText className="h-12 w-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400 font-medium">No resumes yet</p>
              <p className="text-sm text-gray-500 mt-1">
                Upload your first resume to get started.
              </p>
              <Link to="/upload">
                <Button className="mt-4" icon={<HiArrowUpTray className="h-4 w-4" />}>
                  Upload Resume
                </Button>
              </Link>
            </div>
          </Card>
        ) : (
          <div className="space-y-3">
            {recentResumes.map((resume) => (
              <Link
                key={resume.id}
                to={`/analysis/${resume.id}`}
                className="block"
              >
                <Card hoverable>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-blue-500/10 shrink-0">
                        <HiDocumentText className="h-5 w-5 text-blue-400" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-200 truncate">
                          {resume.filename}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <HiClock className="h-3.5 w-3.5 text-gray-500" />
                          <span className="text-xs text-gray-500">
                            {formatDate(resume.uploadDate)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {resume.atsScore != null && (
                        <Badge
                          variant={
                            resume.atsScore >= 80
                              ? 'green'
                              : resume.atsScore >= 60
                                ? 'amber'
                                : 'red'
                          }
                        >
                          {resume.atsScore}%
                        </Badge>
                      )}
                      <HiArrowRight className="h-4 w-4 text-gray-500" />
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
