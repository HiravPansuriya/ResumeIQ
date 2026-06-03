import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

// Layout
import Layout from "./components/layout/Layout";

// Pages
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import OAuthRedirect from "./pages/OAuthRedirect";
import Dashboard from "./pages/Dashboard";
import Upload from "./pages/Upload";
import Analysis from "./pages/Analysis";
import JobMatch from "./pages/JobMatch";
import History from "./pages/History";
import Profile from "./pages/Profile";

const ProtectedRoute = ({ token, children }) => {
  if (!token) return <Navigate to="/login" replace />;
  return children;
};

const AuthRoute = ({ token, children }) => {
  if (token) return <Navigate to="/dashboard" replace />;
  return children;
};

function App() {
  const dispatch = useDispatch();
  const { token } = useSelector((state) => state.auth);

  useEffect(() => {
    // If we have token logic to verify, we can do it here.
    // For now we just rely on Redux state.
  }, [dispatch]);

  return (
    <Router>
      <Routes>
        {/* Public Routes (No Layout or custom Header in Landing) */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<AuthRoute token={token}><Login /></AuthRoute>} />
        <Route path="/register" element={<AuthRoute token={token}><Register /></AuthRoute>} />
        <Route path="/oauth2/redirect" element={<OAuthRedirect />} />
        
        {/* Protected Routes inside Layout */}
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<ProtectedRoute token={token}><Dashboard /></ProtectedRoute>} />
          <Route path="/upload" element={<ProtectedRoute token={token}><Upload /></ProtectedRoute>} />
          <Route path="/analysis/:id" element={<ProtectedRoute token={token}><Analysis /></ProtectedRoute>} />
          <Route path="/analysis" element={<ProtectedRoute token={token}><Analysis /></ProtectedRoute>} />
          <Route path="/job-match" element={<ProtectedRoute token={token}><JobMatch /></ProtectedRoute>} />
          <Route path="/history" element={<ProtectedRoute token={token}><History /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute token={token}><Profile /></ProtectedRoute>} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
