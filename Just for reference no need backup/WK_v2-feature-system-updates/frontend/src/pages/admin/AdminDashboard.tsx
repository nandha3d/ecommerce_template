import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
    Package,
    ShoppingCart,
    Users,
    DollarSign,
    TrendingUp,
    AlertCircle,
    Clock,
} from 'lucide-react'
import * as adminService from '../../services/adminService'
import { DashboardStats } from '../../services/adminService'
import { SEO } from '../../components/seo/SEO'
import toast from 'react-hot-toast'

export default function AdminDashboard() {
    const [stats, setStats] = useState<DashboardStats | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadDashboard()
    }, [])

    const loadDashboard = async () => {
        try {
            const data = await adminService.getDashboard()
            setStats(data)
        } catch (error) {
            toast.error('Failed to load dashboard')
        } finally {
            setLoading(false)
        }
    }

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
        }).format(amount)
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-stone-100 pt-24 pb-12">
                <div className="container-custom">
                    <div className="animate-pulse space-y-6">
                        <div className="h-8 bg-stone-300 rounded w-48"></div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="h-32 bg-stone-300 rounded-xl"></div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    if (!stats) {
        return (
            <div className="min-h-screen bg-stone-100 pt-24 pb-12">
                <div className="container-custom text-center">
                    <AlertCircle className="w-16 h-16 mx-auto text-red-500 mb-4" />
                    <p className="text-gray-600">Failed to load dashboard data</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-stone-100">
            <SEO title="Admin Dashboard" noIndex={true} />
            {/* Header */}
            <section className="pt-24 pb-8 bg-gradient-to-br from-stone-900 via-amber-950 to-stone-950">
                <div className="container-custom">
                    <h1 className="text-3xl font-display font-bold text-white">Admin Dashboard</h1>
                    <p className="text-stone-400 mt-2">Welcome back! Here's your store overview.</p>
                </div>
            </section>

            {/* Stats */}
            <section className="py-8">
                <div className="container-custom">
                    {/* Revenue Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <StatCard
                            title="Total Revenue"
                            value={formatCurrency(stats.revenue.total)}
                            icon={DollarSign}
                            color="text-green-500"
                            bgColor="bg-green-100"
                        />
                        <StatCard
                            title="Today's Revenue"
                            value={formatCurrency(stats.revenue.today)}
                            icon={TrendingUp}
                            color="text-blue-500"
                            bgColor="bg-blue-100"
                        />
                        <StatCard
                            title="Total Orders"
                            value={stats.orders.total.toString()}
                            icon={ShoppingCart}
                            color="text-amber-500"
                            bgColor="bg-amber-100"
                        />
                        <StatCard
                            title="Total Customers"
                            value={stats.users.total.toString()}
                            icon={Users}
                            color="text-purple-500"
                            bgColor="bg-purple-100"
                        />
                    </div>

                    {/* Order Status Cards */}
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Order Status</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <OrderStatusCard
                            title="Pending Orders"
                            count={stats.orders.pending}
                            color="text-orange-600"
                            bgColor="bg-orange-50"
                            link="/admin/orders?status=pending"
                        />
                        <OrderStatusCard
                            title="Processing"
                            count={stats.orders.processing}
                            color="text-blue-600"
                            bgColor="bg-blue-50"
                            link="/admin/orders?status=processing"
                        />
                        <OrderStatusCard
                            title="Orders Today"
                            count={stats.orders.today}
                            color="text-green-600"
                            bgColor="bg-green-50"
                            link="/admin/orders"
                        />
                    </div>

                    {/* Product & Cart Status */}
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Inventory & Carts</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white rounded-xl shadow-sm p-6 border border-amber-100">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">Total Products</p>
                                    <p className="text-2xl font-bold text-gray-900">{stats.products.total}</p>
                                </div>
                                <Package className="w-10 h-10 text-amber-500" />
                            </div>
                            <div className="mt-4 flex gap-4 text-sm">
                                <span className="text-green-600">{stats.products.active} active</span>
                                <span className="text-red-600">{stats.products.out_of_stock} out of stock</span>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm p-6 border border-amber-100">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">Abandoned Carts</p>
                                    <p className="text-2xl font-bold text-gray-900">{stats.carts.abandoned}</p>
                                </div>
                                <Clock className="w-10 h-10 text-red-500" />
                            </div>
                            <p className="mt-4 text-sm text-gray-500">Inactive for 24+ hours</p>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm p-6 border border-amber-100">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">New Users Today</p>
                                    <p className="text-2xl font-bold text-gray-900">{stats.users.today}</p>
                                </div>
                                <Users className="w-10 h-10 text-purple-500" />
                            </div>
                            <Link to="/admin/users" className="mt-4 text-sm text-amber-600 hover:text-amber-700 inline-flex items-center">
                                View all users →
                            </Link>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
                        <QuickLink title="Manage Orders" description="View and update order statuses" href="/admin/orders" />
                        <QuickLink title="Manage Products" description="Add, edit, or remove products" href="/admin/products" />
                        <QuickLink title="View Users" description="See all registered customers" href="/admin/users" />
                    </div>
                </div>
            </section>
        </div>
    )
}

// Stat Card Component
function StatCard({
    title,
    value,
    icon: Icon,
    color,
    bgColor
}: {
    title: string
    value: string
    icon: React.ElementType
    color: string
    bgColor: string
}) {
    return (
        <div className="bg-white rounded-xl shadow-sm p-6 border border-amber-100">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm text-gray-500">{title}</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
                </div>
                <div className={`p-3 rounded-xl ${bgColor}`}>
                    <Icon className={`w-6 h-6 ${color}`} />
                </div>
            </div>
        </div>
    )
}

// Order Status Card
function OrderStatusCard({
    title,
    count,
    color,
    bgColor,
    link
}: {
    title: string
    count: number
    color: string
    bgColor: string
    link: string
}) {
    return (
        <Link to={link} className={`${bgColor} rounded-xl p-6 border hover:shadow-md transition-shadow`}>
            <p className={`text-sm ${color}`}>{title}</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{count}</p>
            <p className="text-sm text-gray-500 mt-2">Click to view →</p>
        </Link>
    )
}

// Quick Link
function QuickLink({ title, description, href }: { title: string; description: string; href: string }) {
    return (
        <Link
            to={href}
            className="bg-white rounded-xl shadow-sm p-6 border border-amber-100 hover:border-amber-300 transition-colors"
        >
            <h3 className="font-semibold text-gray-900">{title}</h3>
            <p className="text-sm text-gray-500 mt-1">{description}</p>
        </Link>
    )
}
