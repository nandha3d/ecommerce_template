import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
    ArrowLeft,
    Package,
    Truck,
    CheckCircle,
    Clock,
    MapPin,
    Phone,
    Mail,
    User,
    CreditCard,
    Save,
} from 'lucide-react'
import * as adminService from '../../services/adminService'
import { AdminOrder, OrderUpdateData } from '../../services/adminService'
import { SEO } from '../../components/seo/SEO'
import toast from 'react-hot-toast'

const ORDER_STATUSES = [
    { value: 'pending', label: 'Pending', color: 'bg-orange-500' },
    { value: 'confirmed', label: 'Confirmed', color: 'bg-blue-500' },
    { value: 'processing', label: 'Processing', color: 'bg-indigo-500' },
    { value: 'packed', label: 'Packed', color: 'bg-purple-500' },
    { value: 'shipped', label: 'Shipped', color: 'bg-sky-500' },
    { value: 'delivered', label: 'Delivered', color: 'bg-green-500' },
    { value: 'cancelled', label: 'Cancelled', color: 'bg-red-500' },
    { value: 'refunded', label: 'Refunded', color: 'bg-gray-500' },
]

export default function AdminOrderDetail() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const [order, setOrder] = useState<AdminOrder | null>(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)

    // Update form
    const [newStatus, setNewStatus] = useState('')
    const [notes, setNotes] = useState('')
    const [courierName, setCourierName] = useState('')
    const [awbNumber, setAwbNumber] = useState('')

    useEffect(() => {
        if (id) {
            loadOrder(parseInt(id))
        }
    }, [id])

    const loadOrder = async (id: number) => {
        setLoading(true)
        try {
            const data = await adminService.getOrder(id)
            setOrder(data)
            setNewStatus(data.status)
            setCourierName(data.courier_name || '')
            setAwbNumber(data.awb_number || '')
        } catch (error) {
            toast.error('Failed to load order')
            navigate('/admin/orders')
        } finally {
            setLoading(false)
        }
    }

    const handleUpdateStatus = async () => {
        if (!order || !newStatus) return

        setSaving(true)
        try {
            const updateData: OrderUpdateData = {
                status: newStatus,
                notes: notes || undefined,
            }

            // Add shipment details if shipping
            if (newStatus === 'shipped') {
                updateData.courier_name = courierName || undefined
                updateData.awb_number = awbNumber || undefined
            }

            await adminService.updateOrderStatus(order.id, updateData)
            toast.success('Order updated successfully')
            loadOrder(order.id)
            setNotes('')
        } catch (error: unknown) {
            const errorMessage = error instanceof Error
                ? error.message
                : (error as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to update order'
            toast.error(errorMessage)
        } finally {
            setSaving(false)
        }
    }

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
        }).format(amount)
    }

    const formatDate = (dateString?: string) => {
        if (!dateString) return 'N/A'
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        })
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-stone-100 pt-24 pb-12">
                <div className="container-custom">
                    <div className="animate-pulse space-y-6">
                        <div className="h-8 bg-stone-300 rounded w-48"></div>
                        <div className="h-64 bg-stone-300 rounded-xl"></div>
                    </div>
                </div>
            </div>
        )
    }

    if (!order) {
        return (
            <div className="min-h-screen bg-stone-100 pt-24 pb-12">
                <div className="container-custom text-center">
                    <p className="text-gray-600">Order not found</p>
                </div>
            </div>
        )
    }

    const currentStatusIndex = ORDER_STATUSES.findIndex(s => s.value === order.status)

    return (
        <div className="min-h-screen bg-stone-100">
            <SEO title="Admin - Order Details" noIndex={true} />
            {/* Header */}
            <section className="pt-24 pb-8 bg-gradient-to-br from-stone-900 via-amber-950 to-stone-950">
                <div className="container-custom">
                    <Link to="/admin/orders" className="inline-flex items-center text-amber-400 hover:text-amber-300 mb-4">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Orders
                    </Link>
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-white font-mono">
                                {order.order_id}
                            </h1>
                            <p className="text-stone-400 mt-2">
                                Created on {formatDate(order.created_at)}
                            </p>
                        </div>
                        <div className={`px-4 py-2 rounded-full text-white ${ORDER_STATUSES.find(s => s.value === order.status)?.color || 'bg-gray-500'
                            }`}>
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </div>
                    </div>
                </div>
            </section>

            <section className="py-8">
                <div className="container-custom">
                    <div className="grid lg:grid-cols-3 gap-8">
                        {/* Main Content */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Status Timeline */}
                            <div className="bg-white rounded-xl shadow-sm p-6 border border-amber-100">
                                <h2 className="font-semibold text-gray-900 mb-4">Order Progress</h2>
                                <div className="flex items-center justify-between mb-4">
                                    {ORDER_STATUSES.slice(0, 6).map((status, index) => (
                                        <div key={status.value} className="flex-1 flex items-center">
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${index <= currentStatusIndex ? status.color + ' text-white' : 'bg-gray-200 text-gray-500'
                                                }`}>
                                                {index < currentStatusIndex ? <CheckCircle className="w-5 h-5" /> : index + 1}
                                            </div>
                                            {index < 5 && (
                                                <div className={`flex-1 h-1 mx-2 ${index < currentStatusIndex ? 'bg-green-500' : 'bg-gray-200'
                                                    }`} />
                                            )}
                                        </div>
                                    ))}
                                </div>
                                <div className="flex justify-between text-xs text-gray-500">
                                    {ORDER_STATUSES.slice(0, 6).map((status) => (
                                        <span key={status.value} className="text-center">{status.label}</span>
                                    ))}
                                </div>
                            </div>

                            {/* Order Items */}
                            <div className="bg-white rounded-xl shadow-sm p-6 border border-amber-100">
                                <h2 className="font-semibold text-gray-900 mb-4">Order Items</h2>
                                <div className="divide-y">
                                    {order.items.map((item) => (
                                        <div key={item.id} className="py-4 flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                                                    <Package className="w-6 h-6 text-amber-600" />
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-900">{item.product_name}</p>
                                                    <p className="text-sm text-gray-500">Qty: {item.quantity} × {formatCurrency(item.price)}</p>
                                                </div>
                                            </div>
                                            <p className="font-medium text-gray-900">{formatCurrency(item.total)}</p>
                                        </div>
                                    ))}
                                </div>

                                {/* Totals */}
                                <div className="mt-6 pt-6 border-t space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">Subtotal</span>
                                        <span>{formatCurrency(order.subtotal)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">GST</span>
                                        <span>{formatCurrency(order.gst_amount)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">Shipping</span>
                                        <span>{formatCurrency(order.shipping_amount)}</span>
                                    </div>
                                    <div className="flex justify-between text-lg font-bold pt-2 border-t">
                                        <span>Total</span>
                                        <span className="text-amber-600">{formatCurrency(order.total)}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Shipping Info */}
                            {order.awb_number && (
                                <div className="bg-white rounded-xl shadow-sm p-6 border border-amber-100">
                                    <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                        <Truck className="w-5 h-5" />
                                        Shipping Details
                                    </h2>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-sm text-gray-500">Courier</p>
                                            <p className="font-medium">{order.courier_name || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">AWB / Tracking Number</p>
                                            <p className="font-medium font-mono">{order.awb_number}</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            {/* Customer Info */}
                            <div className="bg-white rounded-xl shadow-sm p-6 border border-amber-100">
                                <h2 className="font-semibold text-gray-900 mb-4">Customer</h2>
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3">
                                        <User className="w-5 h-5 text-gray-400" />
                                        <span>{order.shipping_name}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Mail className="w-5 h-5 text-gray-400" />
                                        <span className="text-sm">{order.shipping_email}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Phone className="w-5 h-5 text-gray-400" />
                                        <span>{order.shipping_phone}</span>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                                        <div className="text-sm">
                                            <p>{order.shipping_address_line1}</p>
                                            {order.shipping_address_line2 && <p>{order.shipping_address_line2}</p>}
                                            <p>{order.shipping_city}, {order.shipping_state}</p>
                                            <p>{order.shipping_pincode}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Payment Info */}
                            <div className="bg-white rounded-xl shadow-sm p-6 border border-amber-100">
                                <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                    <CreditCard className="w-5 h-5" />
                                    Payment
                                </h2>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Status</span>
                                        <span className={`font-medium ${order.payment_status === 'paid' ? 'text-green-600' : 'text-orange-600'
                                            }`}>
                                            {order.payment_status.toUpperCase()}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Update Status */}
                            <div className="bg-white rounded-xl shadow-sm p-6 border border-amber-100">
                                <h2 className="font-semibold text-gray-900 mb-4">Update Status</h2>

                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            New Status
                                        </label>
                                        <select
                                            value={newStatus}
                                            onChange={(e) => setNewStatus(e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                                        >
                                            {ORDER_STATUSES.map((status) => (
                                                <option key={status.value} value={status.value}>{status.label}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Shipment details for shipped status */}
                                    {newStatus === 'shipped' && (
                                        <>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Courier Name
                                                </label>
                                                <input
                                                    type="text"
                                                    value={courierName}
                                                    onChange={(e) => setCourierName(e.target.value)}
                                                    placeholder="e.g., Delhivery, BlueDart"
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    AWB / Tracking Number
                                                </label>
                                                <input
                                                    type="text"
                                                    value={awbNumber}
                                                    onChange={(e) => setAwbNumber(e.target.value)}
                                                    placeholder="Enter tracking number"
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                                                />
                                            </div>
                                        </>
                                    )}

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Notes (optional)
                                        </label>
                                        <textarea
                                            value={notes}
                                            onChange={(e) => setNotes(e.target.value)}
                                            rows={3}
                                            placeholder="Add notes about this update..."
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                                        />
                                    </div>

                                    <button
                                        onClick={handleUpdateStatus}
                                        disabled={saving || newStatus === order.status}
                                        className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-amber-500 text-white font-medium rounded-lg hover:bg-amber-600 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {saving ? (
                                            <span className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
                                        ) : (
                                            <>
                                                <Save className="w-4 h-4" />
                                                Update Order
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Timestamps */}
                            <div className="bg-white rounded-xl shadow-sm p-6 border border-amber-100">
                                <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                    <Clock className="w-5 h-5" />
                                    Timeline
                                </h2>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Created</span>
                                        <span>{formatDate(order.created_at)}</span>
                                    </div>
                                    {order.packed_at && (
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Packed</span>
                                            <span>{formatDate(order.packed_at)}</span>
                                        </div>
                                    )}
                                    {order.shipped_at && (
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Shipped</span>
                                            <span>{formatDate(order.shipped_at)}</span>
                                        </div>
                                    )}
                                    {order.delivered_at && (
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Delivered</span>
                                            <span>{formatDate(order.delivered_at)}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}
