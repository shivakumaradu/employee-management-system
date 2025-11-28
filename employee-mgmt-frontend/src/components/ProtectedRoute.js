import React from 'react';
import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children, roles }) {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('role');
  if (!token || (roles && !roles.includes(userRole))) {
    return <Navigate to="/" />;
  }
  return children;
}
