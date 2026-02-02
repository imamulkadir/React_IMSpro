import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Package, Truck, Users, ArrowRightLeft, BarChart3, Settings, LogOut, FileText } from 'lucide-react';

const Sidebar = ({ onClose }) => {
    const location = useLocation();
    const { logout } = useAuth();

    const menuItems = [
        { path: '/dashboard', name: 'Dashboard', icon: <LayoutDashboard size={20} /> },
        { path: '/products', name: 'Products', icon: <Package size={20} /> },
        { path: '/suppliers', name: 'Suppliers', icon: <Truck size={20} /> },
        { path: '/customers', name: 'Customers', icon: <Users size={20} /> },
        { path: '/transactions', name: 'Transactions', icon: <ArrowRightLeft size={20} /> },
        { path: '/reports', name: 'Reports', icon: <BarChart3 size={20} /> },
        { path: '/settings', name: 'Settings', icon: <Settings size={20} /> },
    ];

    const { user } = useAuth();

    if (user?.role === 'admin') {
        menuItems.splice(6, 0, { path: '/users', name: 'Users', icon: <Users size={20} /> });
        menuItems.splice(7, 0, { path: '/logs', name: 'Activity Logs', icon: <FileText size={20} /> });
    }

    return (
        <div className="flex flex-col w-64 h-screen bg-slate-900 text-white border-r border-slate-800">
            <div className="flex items-center gap-2 px-6 py-6 border-b border-slate-800">
                <div className="bg-blue-600 p-1.5 rounded-lg">
                   <span className="font-bold text-lg">IMS</span>
                </div>
                <span className="text-xl font-bold tracking-tight">Inventory Pro</span>
            </div>

            <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
                {menuItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            onClick={onClose}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                                isActive 
                                ? 'bg-blue-600 text-white shadow-md shadow-blue-900/20' 
                                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                            }`}
                        >
                            {item.icon}
                            <span className="font-medium">{item.name}</span>
                        </Link>
                    )
                })}
            </nav>

            <div className="p-3 border-t border-slate-800">
                 <button 
                    onClick={logout}
                    className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-slate-400 hover:bg-red-500/10 hover:text-red-500 transition-colors"
                >
                    <LogOut size={20} />
                    <span className="font-medium">Sign Out</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
