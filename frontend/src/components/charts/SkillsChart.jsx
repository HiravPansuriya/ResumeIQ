import { useMemo } from "react";
import { Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

/**
 * SkillsChart — Doughnut chart showing skill distribution.
 *
 * @param {{ name: string, count: number }[]} skills
 * @param {string} title
 */

const PALETTE = [
  "#3b82f6", // blue-500
  "#06b6d4", // cyan-500
  "#8b5cf6", // violet-500
  "#ec4899", // pink-500
  "#f59e0b", // amber-500
  "#22c55e", // green-500
  "#f97316", // orange-500
  "#a855f7", // purple-500
  "#14b8a6", // teal-500
  "#ef4444", // red-500
];

export default function SkillsChart({ skills = [], title = "Skills" }) {
  const chartData = useMemo(
    () => ({
      labels: skills.map((s) => s.name),
      datasets: [
        {
          data: skills.map((s) => s.count ?? s.value ?? 1),
          backgroundColor: skills.map((_, i) => PALETTE[i % PALETTE.length]),
          borderColor: "transparent",
          borderWidth: 2,
          hoverOffset: 8,
        },
      ],
    }),
    [skills],
  );

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      cutout: "65%",
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            color: "#9ca3af",
            padding: 16,
            usePointStyle: true,
            pointStyleWidth: 10,
            font: { size: 12 },
          },
        },
        tooltip: {
          backgroundColor: "rgba(17,24,39,0.9)",
          titleColor: "#f3f4f6",
          bodyColor: "#d1d5db",
          borderColor: "rgba(255,255,255,0.08)",
          borderWidth: 1,
          cornerRadius: 10,
          padding: 12,
        },
      },
    }),
    [],
  );

  if (!skills.length) {
    return (
      <p className="text-sm text-gray-500 text-center py-8">
        No skill data available.
      </p>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3">
      {title && (
        <h4 className="text-sm font-semibold text-gray-300">{title}</h4>
      )}
      <div className="w-full max-w-xs" style={{ height: 280 }}>
        <Doughnut data={chartData} options={options} />
      </div>
    </div>
  );
}
