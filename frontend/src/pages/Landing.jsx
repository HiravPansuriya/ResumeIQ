import { Link, Navigate } from "react-router-dom";
import {
  HiChartBarSquare,
  HiCpuChip,
  HiDocumentMagnifyingGlass,
  HiLightBulb,
  HiArrowRight,
  HiSparkles,
} from "react-icons/hi2";
import useAuth from "../hooks/useAuth";

/* ────────────────────────────────────────────────────────────
   Feature card data
   ──────────────────────────────────────────────────────────── */
const features = [
  {
    icon: HiChartBarSquare,
    title: "ATS Score Analysis",
    description:
      "Get an instant ATS compatibility score with actionable breakdown across formatting, keywords, and structure.",
    gradient: "from-blue-500 to-cyan-400",
  },
  {
    icon: HiCpuChip,
    title: "Smart Skill Extraction",
    description:
      "AI identifies technical, soft, and domain-specific skills in your resume and highlights gaps.",
    gradient: "from-cyan-400 to-teal-400",
  },
  {
    icon: HiDocumentMagnifyingGlass,
    title: "Job Description Matching",
    description:
      "Compare your resume against any job posting to see match percentage and missing qualifications.",
    gradient: "from-purple-500 to-blue-500",
  },
  {
    icon: HiLightBulb,
    title: "AI-Powered Suggestions",
    description:
      "Receive tailored improvement suggestions to boost your resume's ranking in applicant tracking systems.",
    gradient: "from-amber-400 to-orange-500",
  },
];

const stats = [
  { value: "10,000+", label: "Resumes Analyzed" },
  { value: "95%", label: "Accuracy Rate" },
  { value: "50+", label: "Skills Detected" },
];

/* ────────────────────────────────────────────────────────────
   Landing Page Component
   ──────────────────────────────────────────────────────────── */
export default function Landing() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* ── Animated background blobs ───────────────────────── */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 -left-32 h-[500px] w-[500px] rounded-full bg-blue-600/20 blur-[120px] animate-float" />
        <div
          className="absolute top-1/3 right-0 h-[400px] w-[400px] rounded-full bg-purple-600/20 blur-[120px] animate-float"
          style={{ animationDelay: "2s" }}
        />
        <div
          className="absolute bottom-0 left-1/3 h-[350px] w-[350px] rounded-full bg-cyan-500/15 blur-[100px] animate-float"
          style={{ animationDelay: "4s" }}
        />
      </div>

      {/* ── Top Nav (minimal) ───────────────────────────────── */}
      <header className="sticky top-0 z-30 w-full bg-gray-950/50 backdrop-blur-xl border-b border-white/[0.06]">
        <div className="mx-auto flex h-16 max-w-screen-xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400">
              <span className="text-sm font-bold text-white">R</span>
            </div>
            <span className="text-xl font-bold gradient-text">ResumeIQ</span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="rounded-lg px-4 py-2 text-sm font-medium text-gray-300 transition-colors hover:text-white"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-blue-500/25 transition-all hover:shadow-blue-500/40 hover:brightness-110"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* ══════════════════════════════════════════════════════
         HERO SECTION
         ══════════════════════════════════════════════════════ */}
      <section className="relative px-4 pt-24 pb-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-screen-xl text-center">
          {/* Badge */}
          <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.04] px-4 py-1.5 text-xs font-medium text-cyan-400 backdrop-blur-sm animate-fadeIn">
            <HiSparkles className="h-3.5 w-3.5" />
            AI-Powered Resume Intelligence
          </div>

          <h1 className="mx-auto max-w-4xl text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl animate-slideUp">
            <span className="gradient-text">AI-Powered</span>{" "}
            <span className="text-white">Resume Screening</span>
            <br />
            <span className="text-white">&</span>{" "}
            <span className="gradient-text">ATS Optimization</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-400 leading-relaxed animate-slideUp" style={{ animationDelay: "0.15s" }}>
            Upload your resume, paste a job description, and let our AI analyze
            ATS compatibility, extract skills, and provide tailored suggestions
            to land more interviews.
          </p>

          {/* CTA Buttons */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4 animate-slideUp" style={{ animationDelay: "0.3s" }}>
            <Link
              to="/register"
              className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-blue-500/25 transition-all hover:shadow-blue-500/40 hover:brightness-110"
            >
              Get Started
              <HiArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.04] px-7 py-3.5 text-base font-semibold text-gray-300 backdrop-blur-sm transition-all hover:bg-white/[0.08] hover:border-white/[0.2] hover:text-white"
            >
              Login
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
         STATS SECTION
         ══════════════════════════════════════════════════════ */}
      <section className="px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-screen-md grid-cols-3 gap-6">
          {stats.map(({ value, label }) => (
            <div key={label} className="text-center">
              <p className="text-3xl font-bold gradient-text sm:text-4xl">
                {value}
              </p>
              <p className="mt-1 text-sm text-gray-400">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
         FEATURES SECTION
         ══════════════════════════════════════════════════════ */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-screen-xl">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              Everything You Need to{" "}
              <span className="gradient-text">Stand Out</span>
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-gray-400">
              Powerful AI tools designed to supercharge your job search and
              maximize your chances.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon: Icon, title, description, gradient }, i) => (
              <div
                key={title}
                className="group relative overflow-hidden rounded-2xl border border-white/[0.06] bg-white/[0.03] p-6 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-white/[0.12] hover:bg-white/[0.06] hover:shadow-2xl hover:shadow-black/20 animate-slideUp"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                {/* Gradient accent on top */}
                <div
                  className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${gradient} opacity-0 transition-opacity duration-300 group-hover:opacity-100`}
                  aria-hidden
                />

                <div
                  className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${gradient} bg-opacity-15`}
                >
                  <Icon className="h-6 w-6 text-white" />
                </div>

                <h3 className="mb-2 text-lg font-semibold text-white">
                  {title}
                </h3>
                <p className="text-sm leading-relaxed text-gray-400">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
         BOTTOM CTA
         ══════════════════════════════════════════════════════ */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-screen-md rounded-2xl border border-white/[0.06] bg-white/[0.03] p-10 text-center backdrop-blur-md">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            Ready to Optimize Your Resume?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-gray-400">
            Join thousands of professionals using ResumeIQ to land their dream
            jobs faster.
          </p>
          <Link
            to="/register"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-blue-500/25 transition-all hover:shadow-blue-500/40 hover:brightness-110"
          >
            Start Free Analysis
            <HiArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────── */}
      <footer className="border-t border-white/[0.06] px-4 py-8 text-center sm:px-6">
        <p className="text-sm text-gray-500">
          © {new Date().getFullYear()} ResumeIQ. Built with ❤️ for job seekers.
        </p>
      </footer>
    </div>
  );
}
