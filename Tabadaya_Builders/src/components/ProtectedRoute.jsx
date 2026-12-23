// src/components/ProtectedRoute.jsx
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="pt-36 pb-20 text-center">
        <div className="animate-spin w-10 h-10 border-4 border-luxury-gold border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-gray-400 text-sm">Authenticating session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (user?.isBlocked) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    // If manager tries to access admin or vice-versa
    if (user?.role === 'admin') return <Navigate to="/admin" replace />;
    if (user?.role === 'manager') return <Navigate to="/manager" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
