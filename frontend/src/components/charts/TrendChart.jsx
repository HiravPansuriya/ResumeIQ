import { useMemo, useRef } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
);

/**
 * TrendChart — Line chart for ATS score trends over time.
 *
 * @param {{ date: string, score: number }[]} data
 * @param {string} title
 */
export default function TrendChart({ data = [], title = "Score Trend" }) {
  const chartRef = useRef(null);

  const chartData = useMemo(() => {
    /* build gradient lazily once the canvas exists */
    function getGradient(ctx, chartArea) {
      const grad = ctx.createLinearGradient(
        0,
        chartArea.top,
        0,
        chartArea.bottom,
      );
      grad.addColorStop(0, "rgba(6,182,212,0.35)");
      grad.addColorStop(1, "rgba(6,182,212,0.0)");
      return grad;
    }

    return {
      labels: data.map((d) => d.date),
      datasets: [
        {
          label: "ATS Score",
          data: data.map((d) => d.score),
          borderColor: "#06b6d4",
          borderWidth: 2,
          pointBackgroundColor: "#06b6d4",
          pointBorderColor: "#0e1117",
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          tension: 0.35,
          fill: true,
          backgroundColor: (context) => {
            const { ctx, chartArea } = context.chart;
            if (!chartArea) return "transparent";
            return getGradient(ctx, chartArea);
          },
        },
      ],
    };
  }, [data]);

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      scales: {
        x: {
          grid: { color: "rgba(255,255,255,0.04)" },
          ticks: { color: "#6b7280", font: { size: 11 } },
          border: { color: "rgba(255,255,255,0.06)" },
        },
        y: {
          min: 0,
          max: 100,
          grid: { color: "rgba(255,255,255,0.04)" },
          ticks: { color: "#6b7280", font: { size: 11 }, stepSize: 20 },
          border: { color: "rgba(255,255,255,0.06)" },
        },
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: "rgba(17,24,39,0.9)",
          titleColor: "#f3f4f6",
          bodyColor: "#d1d5db",
          borderColor: "rgba(255,255,255,0.08)",
          borderWidth: 1,
          cornerRadius: 10,
          padding: 12,
          callbacks: {
            label: (ctx) => `Score: ${ctx.parsed.y}`,
          },
        },
      },
    }),
    [],
  );

  if (!data.length) {
    return (
      <p className="text-sm text-gray-500 text-center py-8">
        No trend data available.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {title && (
        <h4 className="text-sm font-semibold text-gray-300">{title}</h4>
      )}
      <div className="w-full" style={{ height: 260 }}>
        <Line ref={chartRef} data={chartData} options={options} />
      </div>
    </div>
  );
}
