import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
    Search,
    Plus,
    Edit,
    Trash2,
    Package,
    AlertCircle,
    RotateCcw,
    X,
    Save,
    Upload,
} from 'lucide-react'
import * as adminService from '../../services/adminService'
import { AdminProduct } from '../../services/adminService'
import { SEO } from '../../components/seo/SEO'
import toast from 'react-hot-toast'

interface ProductFormData {
    name: string
    description: string
    short_description: string
    price: string
    compare_price: string
    gst_rate: string
    sku: string
    stock: string
    is_active: boolean
    category: string
    weight: string
    ingredients: string
}

const initialFormData: ProductFormData = {
    name: '',
    description: '',
    short_description: '',
    price: '',
    compare_price: '',
    gst_rate: '18',
    sku: '',
    stock: '0',
    is_active: true,
    category: '',
    weight: '',
    ingredients: '',
}

export default function AdminProducts() {
    const [products, setProducts] = useState<AdminProduct[]>([])
    const [loading, setLoading] = useState(true)
    const [pagination, setPagination] = useState({ current_page: 1, last_page: 1, total: 0 })
    const [search, setSearch] = useState('')
    const [deleting, setDeleting] = useState<number | null>(null)
    const [activeTab, setActiveTab] = useState<'active' | 'trashed'>('active')

    // Modal states
    const [showModal, setShowModal] = useState(false)
    const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null)
    const [formData, setFormData] = useState<ProductFormData>(initialFormData)
    const [imageFile, setImageFile] = useState<File | null>(null)
    const [imagePreview, setImagePreview] = useState<string | null>(null)
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        loadProducts()
    }, [activeTab])

    const loadProducts = async (page = 1, searchQuery = '') => {
        setLoading(true)
        try {
            const params: Record<string, string | number> = { page }
            if (searchQuery) params.search = searchQuery

            const data = activeTab === 'active'
                ? await adminService.getProducts(params)
                : await adminService.getTrashedProducts(params)
            setProducts(data.products)
            setPagination(data.pagination)
        } catch (error) {
            toast.error('Failed to load products')
        } finally {
            setLoading(false)
        }
    }

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault()
        loadProducts(1, search)
    }

    const handleDelete = async (productId: number) => {
        if (!confirm('Are you sure you want to delete this product?')) return

        setDeleting(productId)
        try {
            await adminService.deleteProduct(productId)
            toast.success('Product moved to trash')
            loadProducts(pagination.current_page, search)
        } catch (error) {
            toast.error('Failed to delete product')
        } finally {
            setDeleting(null)
        }
    }

    const handleRestore = async (productId: number) => {
        setDeleting(productId)
        try {
            await adminService.restoreProduct(productId)
            toast.success('Product restored successfully')
            loadProducts(pagination.current_page, search)
        } catch (error) {
            toast.error('Failed to restore product')
        } finally {
            setDeleting(null)
        }
    }

    const handleForceDelete = async (productId: number) => {
        if (!confirm('Are you sure you want to PERMANENTLY delete this product? This cannot be undone!')) return

        setDeleting(productId)
        try {
            await adminService.forceDeleteProduct(productId)
            toast.success('Product permanently deleted')
            loadProducts(pagination.current_page, search)
        } catch (error) {
            toast.error('Failed to delete product')
        } finally {
            setDeleting(null)
        }
    }

    const openCreateModal = () => {
        setEditingProduct(null)
        setFormData(initialFormData)
        setImageFile(null)
        setImagePreview(null)
        setShowModal(true)
    }

    const openEditModal = (product: AdminProduct) => {
        setEditingProduct(product)
        setFormData({
            name: product.name,
            description: product.description || '',
            short_description: '',
            price: product.price.toString(),
            compare_price: product.sale_price?.toString() || '',
            gst_rate: product.gst_rate.toString(),
            sku: product.sku || '',
            stock: product.stock.toString(),
            is_active: product.is_active,
            category: product.category || '',
            weight: product.weight || '',
            ingredients: '',
        })
        setImagePreview(product.image_url || product.image || null)
        setImageFile(null)
        setShowModal(true)
    }

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            setImageFile(file)
            const reader = new FileReader()
            reader.onloadend = () => {
                setImagePreview(reader.result as string)
            }
            reader.readAsDataURL(file)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)

        try {
            const data = new FormData()
            data.append('name', formData.name)
            data.append('description', formData.description)
            data.append('short_description', formData.short_description)
            data.append('price', formData.price)
            if (formData.compare_price) data.append('compare_price', formData.compare_price)
            data.append('gst_rate', formData.gst_rate)
            if (formData.sku) data.append('sku', formData.sku)
            data.append('stock', formData.stock)
            data.append('is_active', formData.is_active ? '1' : '0')
            if (formData.category) data.append('category', formData.category)
            if (formData.weight) data.append('weight', formData.weight)
            if (formData.ingredients) data.append('ingredients', formData.ingredients)
            if (imageFile) data.append('image', imageFile)

            if (editingProduct) {
                await adminService.updateProduct(editingProduct.id, data)
                toast.success('Product updated successfully')
            } else {
                await adminService.createProduct(data)
                toast.success('Product created successfully')
            }

            setShowModal(false)
            loadProducts(pagination.current_page, search)
        } catch (error: unknown) {
            const err = error as { response?: { data?: { message?: string } } }
            toast.error(err.response?.data?.message || 'Failed to save product')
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

    return (
        <div className="min-h-screen bg-stone-100">
            <SEO title="Admin - Products" noIndex={true} />
            {/* Header */}
            <section className="pt-24 pb-8 bg-gradient-to-br from-stone-900 via-amber-950 to-stone-950">
                <div className="container-custom">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center gap-2 text-sm text-stone-400 mb-2">
                                <Link to="/admin" className="hover:text-amber-400">Dashboard</Link>
                                <span>/</span>
                                <span className="text-amber-400">Products</span>
                            </div>
                            <h1 className="text-3xl font-display font-bold text-white">Manage Products</h1>
                        </div>
                        <button
                            onClick={openCreateModal}
                            className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg transition-colors"
                        >
                            <Plus className="w-5 h-5" />
                            Add Product
                        </button>
                    </div>
                </div>
            </section>

            {/* Content */}
            <section className="py-8">
                <div className="container-custom">
                    {/* Tabs */}
                    <div className="flex gap-4 mb-6">
                        <button
                            onClick={() => setActiveTab('active')}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${activeTab === 'active'
                                    ? 'bg-amber-500 text-white'
                                    : 'bg-white text-gray-700 hover:bg-gray-50'
                                }`}
                        >
                            Active Products
                        </button>
                        <button
                            onClick={() => setActiveTab('trashed')}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${activeTab === 'trashed'
                                    ? 'bg-red-500 text-white'
                                    : 'bg-white text-gray-700 hover:bg-gray-50'
                                }`}
                        >
                            <RotateCcw className="w-4 h-4 inline mr-2" />
                            Trash
                        </button>
                    </div>

                    {/* Search */}
                    <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
                        <form onSubmit={handleSearch} className="flex gap-4">
                            <div className="flex-1 relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search products by name or SKU..."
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

                    {/* Products Table */}
                    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                        {loading ? (
                            <div className="p-8 text-center">
                                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-500 mx-auto"></div>
                                <p className="mt-4 text-gray-500">Loading products...</p>
                            </div>
                        ) : products.length === 0 ? (
                            <div className="p-8 text-center">
                                <Package className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                                <p className="text-gray-500">
                                    {activeTab === 'active' ? 'No products found' : 'No deleted products'}
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-stone-50 border-b border-stone-200">
                                        <tr>
                                            <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Product</th>
                                            <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">SKU</th>
                                            <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Price</th>
                                            <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Stock</th>
                                            <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Status</th>
                                            <th className="text-right px-6 py-4 text-sm font-semibold text-gray-600">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-stone-100">
                                        {products.map((product) => (
                                            <tr key={product.id} className="hover:bg-stone-50">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        {(product.image_url || product.image) ? (
                                                            <img
                                                                src={product.image_url || product.image || ''}
                                                                alt={product.name}
                                                                className="w-12 h-12 rounded-lg object-cover"
                                                            />
                                                        ) : (
                                                            <div className="w-12 h-12 rounded-lg bg-stone-200 flex items-center justify-center">
                                                                <Package className="w-6 h-6 text-stone-400" />
                                                            </div>
                                                        )}
                                                        <div>
                                                            <p className="font-medium text-gray-900">{product.name}</p>
                                                            {product.category && (
                                                                <p className="text-sm text-gray-500">{product.category}</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-600">{product.sku || '-'}</td>
                                                <td className="px-6 py-4">
                                                    <div>
                                                        <p className="font-medium text-gray-900">{formatCurrency(product.price)}</p>
                                                        {product.sale_price && (
                                                            <p className="text-sm text-green-600">{formatCurrency(product.sale_price)}</p>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${product.stock === 0
                                                            ? 'bg-red-100 text-red-700'
                                                            : product.stock < 10
                                                                ? 'bg-yellow-100 text-yellow-700'
                                                                : 'bg-green-100 text-green-700'
                                                        }`}>
                                                        {product.stock === 0 ? (
                                                            <>
                                                                <AlertCircle className="w-3 h-3" />
                                                                Out of Stock
                                                            </>
                                                        ) : (
                                                            `${product.stock} in stock`
                                                        )}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${product.is_active
                                                            ? 'bg-green-100 text-green-700'
                                                            : 'bg-gray-100 text-gray-700'
                                                        }`}>
                                                        {product.is_active ? 'Active' : 'Inactive'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-end gap-2">
                                                        {activeTab === 'active' ? (
                                                            <>
                                                                <button
                                                                    onClick={() => openEditModal(product)}
                                                                    className="p-2 text-gray-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                                                                    title="Edit product"
                                                                >
                                                                    <Edit className="w-4 h-4" />
                                                                </button>
                                                                <button
                                                                    onClick={() => handleDelete(product.id)}
                                                                    disabled={deleting === product.id}
                                                                    className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                                                                    title="Move to trash"
                                                                >
                                                                    <Trash2 className="w-4 h-4" />
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <button
                                                                    onClick={() => handleRestore(product.id)}
                                                                    disabled={deleting === product.id}
                                                                    className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors disabled:opacity-50"
                                                                    title="Restore product"
                                                                >
                                                                    <RotateCcw className="w-4 h-4" />
                                                                </button>
                                                                <button
                                                                    onClick={() => handleForceDelete(product.id)}
                                                                    disabled={deleting === product.id}
                                                                    className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                                                                    title="Delete permanently"
                                                                >
                                                                    <Trash2 className="w-4 h-4" />
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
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
                                        onClick={() => loadProducts(pagination.current_page - 1, search)}
                                        disabled={pagination.current_page === 1}
                                        className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Previous
                                    </button>
                                    <button
                                        onClick={() => loadProducts(pagination.current_page + 1, search)}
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

            {/* Create/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between p-6 border-b border-gray-200">
                            <h2 className="text-xl font-bold text-gray-900">
                                {editingProduct ? 'Edit Product' : 'Add New Product'}
                            </h2>
                            <button
                                onClick={() => setShowModal(false)}
                                className="p-2 text-gray-400 hover:text-gray-600 rounded-lg"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-6">
                            {/* Image Upload */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Product Image
                                </label>
                                <div className="flex items-center gap-4">
                                    {imagePreview ? (
                                        <img
                                            src={imagePreview}
                                            alt="Preview"
                                            className="w-24 h-24 rounded-lg object-cover"
                                        />
                                    ) : (
                                        <div className="w-24 h-24 rounded-lg bg-stone-200 flex items-center justify-center">
                                            <Package className="w-8 h-8 text-stone-400" />
                                        </div>
                                    )}
                                    <label className="cursor-pointer px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
                                        <Upload className="w-4 h-4 inline mr-2" />
                                        Upload Image
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                            className="hidden"
                                        />
                                    </label>
                                </div>
                            </div>

                            {/* Basic Info */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Product Name *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        required
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        SKU
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.sku}
                                        onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Category
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    />
                                </div>
                            </div>

                            {/* Pricing */}
                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Price (₹) *
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={formData.price}
                                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                        required
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Compare Price (₹)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={formData.compare_price}
                                        onChange={(e) => setFormData({ ...formData, compare_price: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        GST Rate (%) *
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        max="100"
                                        value={formData.gst_rate}
                                        onChange={(e) => setFormData({ ...formData, gst_rate: e.target.value })}
                                        required
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    />
                                </div>
                            </div>

                            {/* Inventory */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Stock *
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={formData.stock}
                                        onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                        required
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Weight
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="e.g., 500g"
                                        value={formData.weight}
                                        onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    />
                                </div>
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Description
                                </label>
                                <textarea
                                    rows={4}
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                                />
                            </div>

                            {/* Status */}
                            <div className="flex items-center gap-3">
                                <input
                                    type="checkbox"
                                    id="is_active"
                                    checked={formData.is_active}
                                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                                    className="w-4 h-4 text-amber-500 border-gray-300 rounded focus:ring-amber-500"
                                />
                                <label htmlFor="is_active" className="text-sm font-medium text-gray-700">
                                    Product is active and visible to customers
                                </label>
                            </div>

                            {/* Actions */}
                            <div className="flex justify-end gap-4 pt-4 border-t border-gray-200">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-6 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-6 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 disabled:opacity-50 inline-flex items-center gap-2"
                                >
                                    {saving ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="w-4 h-4" />
                                            {editingProduct ? 'Update Product' : 'Create Product'}
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
