import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
    Search,
    Users,
    Mail,
    Phone,
    ShoppingBag,
    Calendar,
} from 'lucide-react'
import * as adminService from '../../services/adminService'
import { SEO } from '../../components/seo/SEO'
import toast from 'react-hot-toast'

interface AdminUser {
    id: number
    name: string
    email: string
    phone: string | null
    is_admin: boolean
    email_verified_at: string | null
    created_at: string
    orders_count: number
}

export default function AdminUsers() {
    const [users, setUsers] = useState<AdminUser[]>([])
    const [loading, setLoading] = useState(true)
    const [pagination, setPagination] = useState({ current_page: 1, last_page: 1, total: 0 })
    const [search, setSearch] = useState('')

    useEffect(() => {
        loadUsers()
    }, [])

    const loadUsers = async (page = 1, searchQuery = '') => {
        setLoading(true)
        try {
            const params: Record<string, string | number> = { page }
            if (searchQuery) params.search = searchQuery

            const data = await adminService.getUsers(params)
            setUsers(data.users)
            setPagination(data.pagination)
        } catch (error) {
            toast.error('Failed to load users')
        } finally {
            setLoading(false)
        }
    }

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault()
        loadUsers(1, search)
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        })
    }

    return (
        <div className="min-h-screen bg-stone-100">
            <SEO title="Admin - Users" noIndex={true} />
            {/* Header */}
            <section className="pt-24 pb-8 bg-gradient-to-br from-stone-900 via-amber-950 to-stone-950">
                <div className="container-custom">
                    <div className="flex items-center gap-2 text-sm text-stone-400 mb-2">
                        <Link to="/admin" className="hover:text-amber-400">Dashboard</Link>
                        <span>/</span>
                        <span className="text-amber-400">Users</span>
                    </div>
                    <h1 className="text-3xl font-display font-bold text-white">Manage Users</h1>
                    <p className="text-stone-400 mt-2">View all registered customers</p>
                </div>
            </section>

            {/* Content */}
            <section className="py-8">
                <div className="container-custom">
                    {/* Search */}
                    <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
                        <form onSubmit={handleSearch} className="flex gap-4">
                            <div className="flex-1 relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search users by name or email..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                                />
                            </div>
                            <button
                                type="submit"
                                className="px-6 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors"
                            >
                                Search
                            </button>
                        </form>
                    </div>

                    {/* Users Table */}
                    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                        {loading ? (
                            <div className="p-8 text-center">
                                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-500 mx-auto"></div>
                                <p className="mt-4 text-gray-500">Loading users...</p>
                            </div>
                        ) : users.length === 0 ? (
                            <div className="p-8 text-center">
                                <Users className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                                <p className="text-gray-500">No users found</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-stone-50 border-b border-stone-200">
                                        <tr>
                                            <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">User</th>
                                            <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Contact</th>
                                            <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Orders</th>
                                            <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Joined</th>
                                            <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Role</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-stone-100">
                                        {users.map((user) => (
                                            <tr key={user.id} className="hover:bg-stone-50">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white font-bold">
                                                            {user.name.charAt(0).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-gray-900">{user.name}</p>
                                                            <p className="text-sm text-gray-500">ID: {user.id}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="space-y-1">
                                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                                            <Mail className="w-4 h-4" />
                                                            {user.email}
                                                        </div>
                                                        {user.phone && (
                                                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                                                <Phone className="w-4 h-4" />
                                                                {user.phone}
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <ShoppingBag className="w-4 h-4 text-amber-500" />
                                                        <span className="font-medium text-gray-900">{user.orders_count}</span>
                                                        <span className="text-sm text-gray-500">orders</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                                        <Calendar className="w-4 h-4" />
                                                        {formatDate(user.created_at)}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${user.is_admin
                                                            ? 'bg-purple-100 text-purple-700'
                                                            : 'bg-gray-100 text-gray-700'
                                                        }`}>
                                                        {user.is_admin ? 'Admin' : 'Customer'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* Pagination */}
                        {pagination.last_page > 1 && (
                            <div className="px-6 py-4 border-t border-stone-200 flex items-center justify-between">
                                <p className="text-sm text-gray-500">
                                    Showing page {pagination.current_page} of {pagination.last_page} ({pagination.total} total)
                                </p>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => loadUsers(pagination.current_page - 1, search)}
                                        disabled={pagination.current_page === 1}
                                        className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Previous
                                    </button>
                                    <button
                                        onClick={() => loadUsers(pagination.current_page + 1, search)}
                                        disabled={pagination.current_page === pagination.last_page}
                                        className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Next
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </section>
        </div>
    )
}
