import { useMemo } from "react";
import { Radar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

export default function RadarChart({ data = [], title = "Skill Readiness" }) {
  const chartData = useMemo(() => ({
    labels: data.map(d => d.subject),
    datasets: [
      {
        label: 'Current Level',
        data: data.map(d => d.value),
        backgroundColor: 'rgba(59, 130, 246, 0.2)',
        borderColor: '#3b82f6',
        borderWidth: 2,
        pointBackgroundColor: '#3b82f6',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#3b82f6',
      },
      {
        label: 'Target Level',
        data: data.map(d => d.fullMark),
        backgroundColor: 'rgba(255, 255, 255, 0.02)',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        borderDash: [5, 5],
        pointRadius: 0,
      }
    ],
  }), [data]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        angleLines: {
          color: 'rgba(255, 255, 255, 0.08)'
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.08)'
        },
        pointLabels: {
          color: '#9ca3af',
          font: {
            size: 11
          }
        },
        ticks: {
          display: false,
          stepSize: 20
        },
        suggestedMin: 0,
        suggestedMax: 100
      }
    },
    plugins: {
      legend: {
        display: false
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
    }
  };

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      {title && (
        <h4 className="text-sm font-semibold text-gray-300">{title}</h4>
      )}
      <div className="w-full" style={{ height: 300 }}>
        <Radar data={chartData} options={options} />
      </div>
    </div>
  );
}
