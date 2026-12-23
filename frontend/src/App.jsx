import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Loading from "./components/Loading.jsx";
import Landing from "./pages/Landing.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import Campaigns from "./pages/Campaigns.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Creators from "./pages/Creators.jsx";
import AppLayout from "./layouts/AppLayout.jsx";
import { useAuth } from "./context/AuthContext.jsx";

function AppRoutes() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Loading label="Opening your space…" />;
  return <AppLayout><Routes>
    <Route path="/" element={<Landing />} />
    <Route path="/campaigns" element={<Campaigns />} />
    <Route path="/creators" element={user?.role === "brand" ? <Creators /> : <Navigate to={user ? "/dashboard" : "/login"} replace />} />
    <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <AuthPage mode="login" />} />
    <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <AuthPage mode="register" />} />
    <Route path="/dashboard" element={user ? <Dashboard key={user.id} /> : <Navigate to="/login" state={{ from: location }} replace />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></AppLayout>;
}
export default function App() { return <AppRoutes />; }
