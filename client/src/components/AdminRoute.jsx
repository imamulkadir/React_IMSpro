import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminRoute = () => {
    const { user, loading } = useAuth();

    if (loading) {
        return <div className="p-4">Loading authorization...</div>;
    }

    if (user && user.role === 'admin') {
        return <Outlet />;
    } else {
        return <Navigate to="/dashboard" />;
    }
};

export default AdminRoute;
