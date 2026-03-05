import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ProtectedRoute from '../ProtectedRoute/ProtectedRoute';
import toast from 'react-hot-toast';

interface RoleProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: string[];
}

export default function RoleProtectedRoute({
  children,
  allowedRoles,
}: RoleProtectedRouteProps) {
  const { authenticated, initialized, hasRole } = useAuth();

  if (!initialized) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-gray-900 text-white">
        Initializing access control...
      </div>
    );
  }

  if (!authenticated) {
    return <Navigate to="/" replace />;
  }
  const isAuthorized = hasRole(allowedRoles);

  if (!isAuthorized) {
    toast.error('You do not have permission to access this page');
    return <Navigate to="/dashboard" replace />;
  }

  return <ProtectedRoute>{children}</ProtectedRoute>;
}
