import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center relative overflow-hidden">
        {/* Decorative orb */}
        <div className="absolute top-1/3 left-1/3 w-72 h-72 bg-accent-500/[0.03] rounded-full blur-[100px] animate-float"></div>
        
        <div className="glass rounded-2xl p-14 text-center glow-primary animate-fade-in relative noise-overlay">
          <div className="relative z-10">
            <div className="flex items-center gap-3 justify-center">
              <div className="w-2 h-2 bg-accent-400 rounded-full typing-dot"></div>
              <div className="w-2 h-2 bg-accent-400 rounded-full typing-dot"></div>
              <div className="w-2 h-2 bg-accent-400 rounded-full typing-dot"></div>
            </div>
            <p className="text-surface-400 mt-5 text-sm font-medium">Loading…</p>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
