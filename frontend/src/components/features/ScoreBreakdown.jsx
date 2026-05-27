import { useEffect, useState } from "react";

/**
 * ScoreBreakdown — Horizontal animated bars for each ATS category.
 *
 * @param {Object} breakdown  e.g. { Skills: 85, Keywords: 70, Experience: 60, Education: 90, Formatting: 75 }
 *                            Values 0-100. Optionally { score, weight } objects.
 */

/* colour palette per bar index */
const BAR_COLORS = [
  "from-blue-500 to-cyan-400",
  "from-violet-500 to-purple-400",
  "from-amber-500 to-yellow-400",
  "from-emerald-500 to-green-400",
  "from-pink-500 to-rose-400",
];

export default function ScoreBreakdown({ breakdown = {} }) {
  const [animate, setAnimate] = useState(false);

  /* trigger bar animation after mount */
  useEffect(() => {
    const id = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const entries = Object.entries(breakdown).map(([key, val], i) => {
    const score = typeof val === "object" ? val.score : val;
    const weight = typeof val === "object" ? val.weight : null;
    return { key, score, weight, color: BAR_COLORS[i % BAR_COLORS.length] };
  });

  if (!entries.length) {
    return (
      <p className="text-sm text-gray-500 text-center py-4">
        No breakdown data.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {entries.map(({ key, score, weight, color }) => (
        <div key={key} className="flex flex-col gap-1.5">
          {/* label row */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-300 font-medium">{key}</span>
            <span className="text-gray-400">
              {score}
              <span className="text-gray-600">/100</span>
              {weight != null && (
                <span className="ml-2 text-xs text-gray-600">
                  (×{weight})
                </span>
              )}
            </span>
          </div>

          {/* bar track */}
          <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${color} transition-all duration-700 ease-out`}
              style={{ width: animate ? `${score}%` : "0%" }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
