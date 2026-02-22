import React, { useEffect, useState } from 'react';
import {
    Users,
    ShoppingBag,
    DollarSign,
    TrendingUp,
    ArrowUpRight,
    ArrowDownRight
} from 'lucide-react';
import { Card, Badge } from '../../../../components/ui';
import { dashboardService } from '../../../../services/dashboard.service';
import type { DashboardStats } from '../../../../types/dashboard';
import { useGlobalization } from '../../../../context/GlobalizationContext';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';

export const DashboardPage: React.FC = () => {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);
    const { formatPrice } = useGlobalization();

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = await dashboardService.getStats();
                setStats(data);
            } catch (error) {
                console.error('Failed to fetch dashboard stats:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) return <div className="p-8">Loading dashboard...</div>;
    if (!stats) return <div className="p-8 text-red-500">Error loading data.</div>;

    const statCards = [
        {
            title: 'Total Revenue',
            value: formatPrice(stats.revenue.total),
            change: stats.revenue.change_percentage,
            icon: DollarSign,
            color: 'text-green-600',
            bg: 'bg-green-100',
        },
        {
            title: 'Total Orders',
            value: stats.orders.total,
            change: stats.orders.change_percentage,
            icon: ShoppingBag,
            color: 'text-blue-600',
            bg: 'bg-blue-100',
        },
        {
            title: 'Total Products',
            value: stats.products.total,
            change: null,
            icon: TrendingUp,
            color: 'text-purple-600',
            bg: 'bg-purple-100',
        },
        {
            title: 'Total Customers',
            value: stats.customers.total,
            change: stats.customers.change_percentage,
            icon: Users,
            color: 'text-orange-600',
            bg: 'bg-orange-100',
        },
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                <Badge variant="info">Real-time Updates</Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat, index) => (
                    <Card key={index} className="flex items-center space-x-4">
                        <div className={`p-3 rounded-xl ${stat.bg}`}>
                            <stat.icon className={`w-6 h-6 ${stat.color}`} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                            <div className="flex items-baseline space-x-2">
                                <span className="text-2xl font-bold text-gray-900">{stat.value}</span>
                                {stat.change !== null && (
                                    <span className={`text-xs font-medium flex items-center ${stat.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                        {stat.change >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                                        {Math.abs(stat.change)}%
                                    </span>
                                )}
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2" title="Revenue Overview">
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={stats.revenue_chart}>
                                <defs>
                                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="date" />
                                <YAxis hide />
                                <Tooltip
                                    contentStyle={{
                                        borderRadius: '8px',
                                        border: '1px solid #e2e8f0',
                                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                                    }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="amount"
                                    stroke="#0ea5e9"
                                    fillOpacity={1}
                                    fill="url(#colorRevenue)"
                                    strokeWidth={2}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card title="Top Products">
                    <div className="space-y-4">
                        {stats.top_products.map((product) => (
                            <div key={product.id} className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                    <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-xs font-bold text-gray-400">
                                        IMG
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-gray-900 line-clamp-1">{product.name}</p>
                                        <p className="text-xs text-gray-500">{product.units_sold} units sold</p>
                                    </div>
                                </div>
                                <span className="text-sm font-bold text-gray-900">{formatPrice(product.revenue)}</span>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>
        </div>
    );
};
