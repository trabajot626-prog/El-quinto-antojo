import { Navigate, Outlet } from "react-router";

export default function ProtectedRoute() {
  const rawSession = localStorage.getItem("el_quinto_antojo_session");

  if (!rawSession) {
    return <Navigate to="/" replace />;
  }

  try {
    const session = JSON.parse(rawSession);
    if (!session.expiresAt || Date.now() > Number(session.expiresAt)) {
      localStorage.removeItem("el_quinto_antojo_session");
      return <Navigate to="/" replace />;
    }
  } catch {
    localStorage.removeItem("el_quinto_antojo_session");
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
