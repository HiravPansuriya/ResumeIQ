import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  HiChartBarSquare,
  HiArrowUpTray,
  HiDocumentMagnifyingGlass,
  HiClock,
  HiUser,
  HiChevronLeft,
} from "react-icons/hi2";

const sidebarItems = [
  { to: "/dashboard", label: "Dashboard", icon: HiChartBarSquare },
  { to: "/upload", label: "Upload Resume", icon: HiArrowUpTray },
  { to: "/job-match", label: "Job Match", icon: HiDocumentMagnifyingGlass },
  { to: "/history", label: "History", icon: HiClock },
  { to: "/profile", label: "Profile", icon: HiUser },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={[
        "hidden lg:flex flex-col shrink-0 h-[calc(100vh-4rem)] sticky top-16",
        "bg-gray-950/40 backdrop-blur-md border-r border-white/[0.06]",
        "transition-all duration-300 ease-in-out",
        collapsed ? "w-[72px]" : "w-60",
      ].join(" ")}
    >
      {/* ── Brand / Collapse Toggle ─────────────────────────── */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-white/[0.06]">
        {!collapsed && (
          <span className="text-sm font-semibold text-gray-400 uppercase tracking-wider animate-fadeIn">
            Menu
          </span>
        )}
        <button
          onClick={() => setCollapsed((v) => !v)}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-white/[0.06] hover:text-white cursor-pointer"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <HiChevronLeft
            className={`h-4 w-4 transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {/* ── Navigation Items ────────────────────────────────── */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {sidebarItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              [
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium",
                "transition-all duration-200",
                isActive
                  ? "bg-white/[0.08] text-white"
                  : "text-gray-400 hover:text-white hover:bg-white/[0.04]",
                collapsed && "justify-center px-2",
              ]
                .filter(Boolean)
                .join(" ")
            }
          >
            {({ isActive }) => (
              <>
                {/* Active gradient left border */}
                {isActive && (
                  <span
                    className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-[3px] rounded-r-full bg-gradient-to-b from-blue-500 to-cyan-400"
                    aria-hidden
                  />
                )}
                <Icon
                  className={`h-5 w-5 shrink-0 transition-colors ${isActive ? "text-cyan-400" : "text-gray-500 group-hover:text-gray-300"}`}
                />
                {!collapsed && (
                  <span className="truncate animate-fadeIn">{label}</span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* ── Footer ──────────────────────────────────────────── */}
      <div className="border-t border-white/[0.06] px-3 py-3">
        {!collapsed && (
          <p className="text-[11px] text-gray-600 text-center animate-fadeIn">
            © 2026 ResumeIQ
          </p>
        )}
      </div>
    </aside>
  );
}
