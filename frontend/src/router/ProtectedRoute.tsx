import { Navigate, Outlet, useLocation } from "react-router-dom";
import { ErrorMessage } from "../components/shared/Feedback";
import { useAuth } from "../hooks/useAuth";

export function ProtectedRoute({ admin = false }: { admin?: boolean }) {
  const { user, loading, sessionError, retrySession } = useAuth();
  const location = useLocation();
  if (loading) return <div className="loading-screen">Getting things ready…</div>;
  if (sessionError) return <div className="loading-screen"><div><ErrorMessage message={sessionError} /><button className="button button-primary" onClick={() => void retrySession()}>Try again</button></div></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (admin && user.role !== "admin") return <Navigate to="/" replace />;
  return <Outlet />;
}
