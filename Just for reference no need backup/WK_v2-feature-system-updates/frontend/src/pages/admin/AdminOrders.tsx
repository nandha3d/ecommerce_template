import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
    Search,
    Filter,
    ChevronDown,
    Package,
    Truck,
    CheckCircle,
    XCircle,
    Clock,
    AlertCircle,
    Eye,
} from 'lucide-react'
import * as adminService from '../../services/adminService'
import { AdminOrder } from '../../services/adminService'
import { SEO } from '../../components/seo/SEO'
import toast from 'react-hot-toast'

const ORDER_STATUSES = [
    { value: '', label: 'All Statuses' },
    { value: 'pending', label: 'Pending' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'processing', label: 'Processing' },
    { value: 'packed', label: 'Packed' },
    { value: 'shipped', label: 'Shipped' },
    { value: 'delivered', label: 'Delivered' },
    { value: 'cancelled', label: 'Cancelled' },
    { value: 'refunded', label: 'Refunded' },
]

const PAYMENT_STATUSES = [
    { value: '', label: 'All Payments' },
    { value: 'pending', label: 'Pending' },
    { value: 'paid', label: 'Paid' },
    { value: 'failed', label: 'Failed' },
    { value: 'refunded', label: 'Refunded' },
]

export default function AdminOrders() {
    const [searchParams, setSearchParams] = useSearchParams()
    const [orders, setOrders] = useState<AdminOrder[]>([])
    const [loading, setLoading] = useState(true)
    const [pagination, setPagination] = useState({ current_page: 1, last_page: 1, total: 0 })

    // Filters
    const [search, setSearch] = useState(searchParams.get('search') || '')
    const [status, setStatus] = useState(searchParams.get('status') || '')
    const [paymentStatus, setPaymentStatus] = useState(searchParams.get('payment_status') || '')

    useEffect(() => {
        loadOrders()
    }, [searchParams])

    const loadOrders = async () => {
        setLoading(true)
        try {
            const params: Record<string, string> = {}
            searchParams.forEach((value, key) => {
                if (value) params[key] = value
            })

            const data = await adminService.getOrders(params)
            setOrders(data.orders)
            setPagination(data.pagination)
        } catch (error) {
            toast.error('Failed to load orders')
        } finally {
            setLoading(false)
        }
    }

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault()
        const params = new URLSearchParams(searchParams)
        if (search) params.set('search', search)
        else params.delete('search')
        params.set('page', '1')
        setSearchParams(params)
    }

    const handleFilterChange = (key: string, value: string) => {
        const params = new URLSearchParams(searchParams)
        if (value) params.set(key, value)
        else params.delete(key)
        params.set('page', '1')
        setSearchParams(params)
    }

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
        }).format(amount)
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        })
    }

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'pending': return <Clock className="w-4 h-4 text-orange-500" />
            case 'confirmed': return <CheckCircle className="w-4 h-4 text-blue-500" />
            case 'processing': return <Package className="w-4 h-4 text-indigo-500" />
            case 'packed': return <Package className="w-4 h-4 text-purple-500" />
            case 'shipped': return <Truck className="w-4 h-4 text-blue-600" />
            case 'delivered': return <CheckCircle className="w-4 h-4 text-green-500" />
            case 'cancelled': return <XCircle className="w-4 h-4 text-red-500" />
            case 'refunded': return <AlertCircle className="w-4 h-4 text-gray-500" />
            default: return <Clock className="w-4 h-4 text-gray-400" />
        }
    }

    const getStatusColor = (status: string) => {
        const colors: Record<string, string> = {
            pending: 'bg-orange-100 text-orange-700',
            confirmed: 'bg-blue-100 text-blue-700',
            processing: 'bg-indigo-100 text-indigo-700',
            packed: 'bg-purple-100 text-purple-700',
            shipped: 'bg-sky-100 text-sky-700',
            delivered: 'bg-green-100 text-green-700',
            cancelled: 'bg-red-100 text-red-700',
            refunded: 'bg-gray-100 text-gray-700',
        }
        return colors[status] || 'bg-gray-100 text-gray-700'
    }

    const getPaymentStatusColor = (status: string) => {
        const colors: Record<string, string> = {
            pending: 'bg-yellow-100 text-yellow-700',
            paid: 'bg-green-100 text-green-700',
            failed: 'bg-red-100 text-red-700',
            refunded: 'bg-gray-100 text-gray-700',
        }
        return colors[status] || 'bg-gray-100 text-gray-700'
    }

    return (
        <div className="min-h-screen bg-stone-100">
            <SEO title="Admin - Orders" noIndex={true} />
            {/* Header */}
            <section className="pt-24 pb-8 bg-gradient-to-br from-stone-900 via-amber-950 to-stone-950">
                <div className="container-custom">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-display font-bold text-white">Orders</h1>
                            <p className="text-stone-400 mt-2">{pagination.total} total orders</p>
                        </div>
                        <Link to="/admin" className="text-amber-400 hover:text-amber-300">
                            ← Back to Dashboard
                        </Link>
                    </div>
                </div>
            </section>

            {/* Filters */}
            <section className="py-6 bg-white border-b">
                <div className="container-custom">
                    <div className="flex flex-wrap gap-4 items-center">
                        {/* Search */}
                        <form onSubmit={handleSearch} className="flex-1 min-w-[200px] max-w-md">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search orders..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                                />
                            </div>
                        </form>

                        {/* Status Filter */}
                        <div className="relative">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <select
                                value={status}
                                onChange={(e) => {
                                    setStatus(e.target.value)
                                    handleFilterChange('status', e.target.value)
                                }}
                                className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 appearance-none bg-white"
                            >
                                {ORDER_STATUSES.map((s) => (
                                    <option key={s.value} value={s.value}>{s.label}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        </div>

                        {/* Payment Status Filter */}
                        <div className="relative">
                            <select
                                value={paymentStatus}
                                onChange={(e) => {
                                    setPaymentStatus(e.target.value)
                                    handleFilterChange('payment_status', e.target.value)
                                }}
                                className="pl-4 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 appearance-none bg-white"
                            >
                                {PAYMENT_STATUSES.map((s) => (
                                    <option key={s.value} value={s.value}>{s.label}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        </div>
                    </div>
                </div>
            </section>

            {/* Orders Table */}
            <section className="py-8">
                <div className="container-custom">
                    {loading ? (
                        <div className="bg-white rounded-xl shadow-sm p-8 text-center">
                            <div className="animate-spin w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full mx-auto"></div>
                            <p className="mt-4 text-gray-500">Loading orders...</p>
                        </div>
                    ) : orders.length === 0 ? (
                        <div className="bg-white rounded-xl shadow-sm p-8 text-center">
                            <Package className="w-16 h-16 mx-auto text-gray-300" />
                            <p className="mt-4 text-gray-500">No orders found</p>
                        </div>
                    ) : (
                        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-stone-50 border-b">
                                        <tr>
                                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Order</th>
                                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Customer</th>
                                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Status</th>
                                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Payment</th>
                                            <th className="px-6 py-4 text-right text-sm font-semibold text-gray-900">Total</th>
                                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Date</th>
                                            <th className="px-6 py-4"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {orders.map((order) => (
                                            <tr key={order.id} className="hover:bg-stone-50">
                                                <td className="px-6 py-4">
                                                    <span className="font-mono text-sm font-medium text-gray-900">
                                                        {order.order_id}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div>
                                                        <p className="font-medium text-gray-900">{order.shipping_name}</p>
                                                        <p className="text-sm text-gray-500">{order.shipping_email}</p>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                                                        {getStatusIcon(order.status)}
                                                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getPaymentStatusColor(order.payment_status)}`}>
                                                        {order.payment_status.charAt(0).toUpperCase() + order.payment_status.slice(1)}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right font-medium text-gray-900">
                                                    {formatCurrency(order.total)}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-500">
                                                    {formatDate(order.created_at)}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <Link
                                                        to={`/admin/orders/${order.id}`}
                                                        className="inline-flex items-center gap-1 text-amber-600 hover:text-amber-700 text-sm font-medium"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                        View
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            {pagination.last_page > 1 && (
                                <div className="px-6 py-4 border-t flex items-center justify-between">
                                    <p className="text-sm text-gray-500">
                                        Page {pagination.current_page} of {pagination.last_page}
                                    </p>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => {
                                                const params = new URLSearchParams(searchParams)
                                                params.set('page', (pagination.current_page - 1).toString())
                                                setSearchParams(params)
                                            }}
                                            disabled={pagination.current_page === 1}
                                            className="px-4 py-2 text-sm border rounded-lg disabled:opacity-50 hover:bg-stone-50"
                                        >
                                            Previous
                                        </button>
                                        <button
                                            onClick={() => {
                                                const params = new URLSearchParams(searchParams)
                                                params.set('page', (pagination.current_page + 1).toString())
                                                setSearchParams(params)
                                            }}
                                            disabled={pagination.current_page === pagination.last_page}
                                            className="px-4 py-2 text-sm border rounded-lg disabled:opacity-50 hover:bg-stone-50"
                                        >
                                            Next
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </section>
        </div>
    )
}
