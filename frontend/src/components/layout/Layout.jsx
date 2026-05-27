import { Outlet } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import Loader from "../ui/Loader";

export default function Layout() {
  const { isAuthenticated, isLoading } = useAuth();

  // Show full-page loader while auth state is initialising
  if (isLoading) {
    return <Loader variant="fullPage" />;
  }

  // Redirect unauthenticated users should be handled at route level inside App.js with <ProtectedRoute>
  // But we keep this just as fallback, though it's technically duplicative if every route is wrapped.

  return (
    <div className="flex min-h-screen flex-col bg-bg-primary">
      {/* Top Navigation */}
      <Navbar />

      <div className="flex flex-1">
        {/* Side Navigation — desktop only (hidden < lg) */}
        <Sidebar />

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-screen-xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
