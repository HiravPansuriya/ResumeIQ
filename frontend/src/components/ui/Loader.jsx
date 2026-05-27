/**
 * Loader — Multiple loading indicator variants.
 *
 * @param {"spinner"|"dots"|"skeleton"|"fullPage"} variant
 * @param {"sm"|"md"|"lg"} size
 * @param {string} className
 */

const dim = { sm: "h-5 w-5", md: "h-8 w-8", lg: "h-12 w-12" };

/* ── Spinner ─────────────────────────────────────────────── */
function Spinner({ size = "md", className = "" }) {
  return (
    <svg
      className={`animate-spin text-cyan-400 ${dim[size]} ${className}`}
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle
        className="opacity-20"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path
        className="opacity-80"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z"
      />
    </svg>
  );
}

/* ── Dots ─────────────────────────────────────────────────── */
function Dots({ size = "md", className = "" }) {
  const dotSize = { sm: "h-1.5 w-1.5", md: "h-2.5 w-2.5", lg: "h-3.5 w-3.5" };
  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={`${dotSize[size]} rounded-full bg-cyan-400`}
          style={{
            animation: "pulse 1.4s ease-in-out infinite",
            animationDelay: `${i * 0.16}s`,
          }}
        />
      ))}
      <style>{`
        @keyframes pulse {
          0%, 80%, 100% { opacity: 0.25; transform: scale(0.8); }
          40% { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}

/* ── Skeleton ─────────────────────────────────────────────── */
function Skeleton({ className = "" }) {
  return (
    <div
      className={`rounded-xl bg-white/[0.06] overflow-hidden ${className}`}
    >
      <div
        className="h-full w-full"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.04) 50%, transparent 100%)",
          backgroundSize: "200% 100%",
          animation: "shimmer 1.5s ease-in-out infinite",
        }}
      />
      <style>{`
        @keyframes shimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}

/* ── Full Page ────────────────────────────────────────────── */
function FullPage({ className = "" }) {
  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center
                  bg-gray-950/80 backdrop-blur-sm ${className}`}
    >
      <Spinner size="lg" />
      <p className="mt-4 text-sm text-gray-400 animate-pulse">Loading…</p>
    </div>
  );
}

/* ── Unified export ───────────────────────────────────────── */
export default function Loader({
  variant = "spinner",
  size = "md",
  className = "",
}) {
  switch (variant) {
    case "dots":
      return <Dots size={size} className={className} />;
    case "skeleton":
      return <Skeleton className={className} />;
    case "fullPage":
      return <FullPage className={className} />;
    default:
      return <Spinner size={size} className={className} />;
  }
}
