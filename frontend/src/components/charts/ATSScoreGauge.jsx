import { useEffect, useRef, useState } from "react";

/**
 * ATSScoreGauge — Circular SVG gauge with animated score.
 *
 * @param {number}  score   0–100
 * @param {number}  size    SVG width/height (default 200)
 * @param {string}  label   Text beneath the score
 */
export default function ATSScoreGauge({
  score = 0,
  size = 200,
  label = "ATS Score",
}) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const rafRef = useRef(null);

  /* animate on mount / score change */
  useEffect(() => {
    const start = performance.now();
    const duration = 1200; // ms

    function tick(now) {
      const t = Math.min((now - start) / duration, 1);
      /* easeOutCubic */
      const ease = 1 - Math.pow(1 - t, 3);
      setAnimatedScore(Math.round(ease * score));
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [score]);

  /* SVG math */
  const strokeWidth = size * 0.08;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedScore / 100) * circumference;

  /* colour thresholds */
  const color =
    animatedScore > 80
      ? "#22c55e" /* green-500 */
      : animatedScore > 60
        ? "#f59e0b" /* amber-500 */
        : "#ef4444"; /* red-500 */

  return (
    <div className="inline-flex flex-col items-center gap-2">
      <svg
        width={size}
        height={size}
        className="drop-shadow-[0_0_24px_rgba(56,189,248,0.15)]"
      >
        {/* background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={strokeWidth}
        />

        {/* score arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke 0.4s ease" }}
        />

        {/* score text */}
        <text
          x="50%"
          y="48%"
          dominantBaseline="central"
          textAnchor="middle"
          className="fill-gray-100 font-bold"
          style={{ fontSize: size * 0.26 }}
        >
          {animatedScore}
        </text>

        <text
          x="50%"
          y="66%"
          dominantBaseline="central"
          textAnchor="middle"
          className="fill-gray-500"
          style={{ fontSize: size * 0.09 }}
        >
          / 100
        </text>
      </svg>

      {label && (
        <span className="text-sm font-medium text-gray-400">{label}</span>
      )}
    </div>
  );
}
