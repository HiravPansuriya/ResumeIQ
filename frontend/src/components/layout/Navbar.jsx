import { useState, useRef, useEffect } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  HiChartBarSquare,
  HiArrowUpTray,
  HiDocumentMagnifyingGlass,
  HiClock,
  HiBars3,
  HiXMark,
  HiChevronDown,
  HiArrowRightOnRectangle,
  HiUser,
} from "react-icons/hi2";
import useAuth from "../../hooks/useAuth";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: HiChartBarSquare },
  { to: "/upload", label: "Upload", icon: HiArrowUpTray },
  { to: "/job-match", label: "Job Match", icon: HiDocumentMagnifyingGlass },
  { to: "/history", label: "History", icon: HiClock },
];

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const initial = user?.name?.charAt(0)?.toUpperCase() || "U";

  return (
    <nav className="sticky top-0 z-40 w-full bg-gray-950/60 backdrop-blur-xl border-b border-white/[0.06]">
      <div className="mx-auto flex h-16 max-w-screen-2xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* ── Brand ──────────────────────────────────────────── */}
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400">
            <span className="text-sm font-bold text-white">R</span>
          </div>
          <span className="text-xl font-bold gradient-text hidden sm:inline">
            ResumeIQ
          </span>
        </Link>

        {/* ── Desktop Nav Links ──────────────────────────────── */}
        {isAuthenticated && (
          <div className="hidden md:flex items-center gap-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  [
                    "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200",
                    isActive
                      ? "bg-white/[0.08] text-white"
                      : "text-gray-400 hover:text-white hover:bg-white/[0.04]",
                  ].join(" ")
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </div>
        )}

        {/* ── Right Side ────────────────────────────────────── */}
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              {/* User Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm text-gray-300 transition-colors hover:bg-white/[0.06] cursor-pointer"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-xs font-semibold text-white">
                    {initial}
                  </div>
                  <span className="hidden sm:inline max-w-[120px] truncate">
                    {user?.name || "User"}
                  </span>
                  <HiChevronDown
                    className={`h-4 w-4 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {/* Dropdown Menu */}
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 origin-top-right animate-fadeIn rounded-xl border border-white/[0.08] bg-gray-900/95 backdrop-blur-xl shadow-2xl shadow-black/40">
                    <div className="border-b border-white/[0.06] px-4 py-3">
                      <p className="text-sm font-medium text-white truncate">
                        {user?.name}
                      </p>
                      <p className="text-xs text-gray-400 truncate">
                        {user?.email}
                      </p>
                    </div>
                    <div className="py-1.5">
                      <Link
                        to="/profile"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-300 transition-colors hover:bg-white/[0.06] hover:text-white"
                      >
                        <HiUser className="h-4 w-4" />
                        Profile
                      </Link>
                      <button
                        onClick={() => {
                          setDropdownOpen(false);
                          logout();
                        }}
                        className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300 cursor-pointer"
                      >
                        <HiArrowRightOnRectangle className="h-4 w-4" />
                        Log out
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Mobile Hamburger */}
              <button
                onClick={() => setMobileOpen((v) => !v)}
                className="md:hidden rounded-lg p-2 text-gray-400 transition-colors hover:bg-white/[0.06] hover:text-white cursor-pointer"
                aria-label="Toggle menu"
              >
                {mobileOpen ? (
                  <HiXMark className="h-5 w-5" />
                ) : (
                  <HiBars3 className="h-5 w-5" />
                )}
              </button>
            </>
          ) : (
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
          )}
        </div>
      </div>

      {/* ── Mobile Navigation Drawer ──────────────────────── */}
      {isAuthenticated && mobileOpen && (
        <div className="md:hidden animate-slideUp border-t border-white/[0.06] bg-gray-950/90 backdrop-blur-xl">
          <div className="space-y-1 px-4 py-3">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  [
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                    isActive
                      ? "bg-white/[0.08] text-white"
                      : "text-gray-400 hover:text-white hover:bg-white/[0.04]",
                  ].join(" ")
                }
              >
                <Icon className="h-5 w-5" />
                {label}
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
