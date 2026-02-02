import React, { useEffect, useState } from 'react';
import { LayoutDashboard, Package, AlertTriangle, DollarSign, Activity, TrendingUp, TrendingDown, Wallet, Users, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/Dashboard/StatCard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalStoreValue: 0,
        outOfStock: 0,
        lowStock: 0,
        totalProducts: 0,
        totalCustomers: 0,
        totalSuppliers: 0,
        categoryCount: 0,
        totalRevenue: 0,
        totalExpenses: 0,
        netProfit: 0
    });
    const [recentActivity, setRecentActivity] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await fetch('/api/stats/summary', {
                    headers: { 'Authorization': `Bearer ${user.token}` }
                });
                const data = await response.json();
                if (response.ok) {
                    setStats(data);
                }

                const recentRes = await fetch('/api/transactions?limit=4', {
                    headers: { 'Authorization': `Bearer ${user.token}` }
                });
                if (recentRes.ok) {
                    setRecentActivity(await recentRes.json());
                }
            } catch (error) {
                console.error('Error fetching stats:', error);
            } finally {
                setLoading(false);
            }
        };

        if (user) {
            fetchStats();
        }
    }, [user]);

    // Format currency
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount || 0);
    };

    // Dummy data for chart (could be replaced with real data later)
    const chartData = [
        { name: 'Electronics', value: 4000 },
        { name: 'Clothing', value: 3000 },
        { name: 'Groceries', value: 2000 },
        { name: 'Furniture', value: 2780 },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-800">Dashboard Overview</h1>
                <p className="text-gray-500">Welcome back, {user?.name}</p>
            </div>

            {/* Financial Stats Grid */}
            <h2 className="text-lg font-semibold text-gray-700">Financial Performance</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                    title="Total Revenue" 
                    value={formatCurrency(stats.totalRevenue)} 
                    icon={TrendingUp} 
                    color="text-green-600" 
                    bgColor="bg-green-50" 
                />
                <StatCard 
                    title="Total Expenses" 
                    value={formatCurrency(stats.totalExpenses)} 
                    icon={TrendingDown} 
                    color="text-red-600" 
                    bgColor="bg-red-50" 
                />
                <StatCard 
                    title="Net Profit" 
                    value={formatCurrency(stats.netProfit)} 
                    icon={Wallet} 
                    color={stats.netProfit >= 0 ? "text-blue-600" : "text-red-600"}
                    bgColor={stats.netProfit >= 0 ? "bg-blue-50" : "bg-red-50"}
                />
                <StatCard 
                    title="Inventory Value" 
                    value={formatCurrency(stats.totalStoreValue)} 
                    icon={DollarSign} 
                    color="text-purple-600" 
                    bgColor="bg-purple-50" 
                />
            </div>

            {/* Inventory & Entity Stats Grid */}
            <h2 className="text-lg font-semibold text-gray-700 mt-2">Operations</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                <StatCard 
                    title="Total Products" 
                    value={stats.totalProducts} 
                    icon={Package} 
                    color="text-indigo-600" 
                    bgColor="bg-indigo-50" 
                />
                <StatCard 
                    title="Total Customers" 
                    value={stats.totalCustomers} 
                    icon={Users} 
                    color="text-green-600" 
                    bgColor="bg-green-50" 
                />
                <StatCard 
                    title="Total Suppliers" 
                    value={stats.totalSuppliers} 
                    icon={Truck} 
                    color="text-purple-600" 
                    bgColor="bg-purple-50" 
                />
                <StatCard 
                    title="Low Stock Items" 
                    value={stats.lowStock} 
                    icon={Activity} 
                    color="text-orange-600" 
                    bgColor="bg-orange-50" 
                />
                <StatCard 
                    title="Out of Stock" 
                    value={stats.outOfStock} 
                    icon={AlertTriangle} 
                    color="text-red-600" 
                    bgColor="bg-red-50" 
                />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm min-w-0">
                    <h2 className="text-lg font-bold text-gray-800 mb-4">Inventory Distribution</h2>
                    <div className="w-full overflow-x-auto">
                        <BarChart width={600} height={300} data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                            <Tooltip />
                            <Bar dataKey="value" fill="#4F46E5" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </div>
                </div>

                {/* Recent Activity Placeholder */}
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <h2 className="text-lg font-bold text-gray-800 mb-4">Recent Activity</h2>
                    <div className="space-y-4">
                        {recentActivity.length > 0 ? (
                            recentActivity.map((transaction) => (
                                <div key={transaction._id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors border-b border-gray-100 last:border-0">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                            transaction.type === 'IN' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'
                                        }`}>
                                            {transaction.type === 'IN' ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-800">
                                                {transaction.type === 'IN' ? 'Stock In' : 'Stock Out'} - {transaction.product?.name}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {new Date(transaction.createdAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className={`text-sm font-bold ${
                                            transaction.type === 'IN' ? 'text-green-600' : 'text-blue-600'
                                        }`}>
                                            {transaction.type === 'IN' ? '+' : '-'}{transaction.quantity}
                                        </p>
                                        <p className="text-xs text-gray-400">
                                            {formatCurrency(transaction.totalAmount)}
                                        </p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500 text-sm text-center py-10">
                                No recent transactions found.
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
