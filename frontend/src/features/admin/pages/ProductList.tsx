import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store';
import { adminService } from '../../../services/adminService';
import {
    Plus,
    Search,
    Filter,
    Edit,
    Trash2,
    ExternalLink,
    Loader2,
    Package,
    Upload,
    Download,
    CheckSquare,
    Square,
    MoreHorizontal,
    Star,
    StarOff,
    Eye,
    EyeOff,
    X,
    ChevronDown
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { toast } from 'react-hot-toast';
import { useGlobalization } from '../../../context/GlobalizationContext';

const API_BASE = import.meta.env.VITE_API_URL?.replace('/api/v1', '') || 'http://localhost:8000';
function resolveImg(url: string | undefined): string | null {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `${API_BASE}${url.startsWith('/') ? '' : '/'}${url}`;
}

const ProductList: React.FC = () => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
    const [showFilters, setShowFilters] = useState(false);
    const { formatPrice } = useGlobalization();
    const user = useSelector((state: RootState) => state.auth.user);
    const isStoreAdmin = user?.role === 'store_admin';

    const { data, isLoading, error } = useQuery({
        queryKey: ['admin-products', page, search, statusFilter, categoryFilter],
        queryFn: () => adminService.getProducts({
            page,
            search,
            is_active: statusFilter === 'all' ? undefined : statusFilter === 'active' ? 1 : 0,
            category_id: categoryFilter || undefined,
        }),
    });

    const { data: categoriesData } = useQuery({
        queryKey: ['admin-categories'],
        queryFn: adminService.getCategories,
    });

    const categories = categoriesData?.data?.data || [];
    const products = data?.data?.data || [];
    const meta = data?.data?.meta || {};

    // Delete mutation
    const deleteMutation = useMutation({
        mutationFn: (id: number) => adminService.deleteProduct(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-products'] });
            toast.success('Product deleted successfully');
            setDeleteConfirm(null);
        },
        onError: () => toast.error('Failed to delete product'),
    });

    // Bulk mutation
    const bulkMutation = useMutation({
        mutationFn: ({ action, ids }: { action: string; ids: number[] }) =>
            adminService.bulkProducts(action, ids),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['admin-products'] });
            toast.success(`Bulk ${variables.action} applied to ${variables.ids.length} products`);
            setSelectedIds([]);
        },
        onError: () => toast.error('Bulk action failed'),
    });

    const toggleSelect = (id: number) => {
        setSelectedIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const toggleSelectAll = () => {
        if (selectedIds.length === products.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(products.map((p: any) => p.id));
        }
    };

    const handleBulkAction = (action: string) => {
        if (selectedIds.length === 0) {
            toast.error('No products selected');
            return;
        }
        if (action === 'delete' && !confirm(`Delete ${selectedIds.length} products? This cannot be undone.`)) return;
        bulkMutation.mutate({ action, ids: selectedIds });
    };

    if (error) return <div className="card" style={{ color: 'var(--error)', padding: 'var(--space-xl)', textAlign: 'center' }}>Error loading products. Please try again.</div>;

    return (
        <div>
            <div className="flex-between" style={{ marginBottom: 'var(--space-lg)' }}>
                <h1>Product Management</h1>
                <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                    {!isStoreAdmin && (
                        <>
                            <input
                                type="file"
                                id="import-csv"
                                accept=".csv"
                                style={{ display: 'none' }}
                                onChange={async (e) => {
                                    if (e.target.files?.[0]) {
                                        const file = e.target.files[0];
                                        const formData = new FormData();
                                        formData.append('file', file);
                                        const toastId = toast.loading('Importing products...');
                                        try {
                                            await adminService.importProducts(formData);
                                            toast.success('Import started successfully', { id: toastId });
                                        } catch (err) {
                                            toast.error('Import failed', { id: toastId });
                                        }
                                        e.target.value = '';
                                    }
                                }}
                            />
                            <Button
                                variant="ghost"
                                style={{ border: '1px solid var(--border)' }}
                                onClick={() => document.getElementById('import-csv')?.click()}
                                leftIcon={<Upload size={18} />}
                            >
                                Import
                            </Button>
                            <Button
                                variant="ghost"
                                style={{ border: '1px solid var(--border)' }}
                                onClick={async () => {
                                    const toastId = toast.loading('Exporting products...');
                                    try {
                                        const response = await adminService.exportProducts();
                                        const url = window.URL.createObjectURL(new Blob([response.data]));
                                        const link = document.createElement('a');
                                        link.href = url;
                                        link.setAttribute('download', 'products_export.csv');
                                        document.body.appendChild(link);
                                        link.click();
                                        link.remove();
                                        toast.success('Export downloaded', { id: toastId });
                                    } catch (err) {
                                        toast.error('Export failed', { id: toastId });
                                    }
                                }}
                                leftIcon={<Download size={18} />}
                            >
                                Export
                            </Button>
                            <Button
                                onClick={() => navigate('/admin/products/create')}
                                leftIcon={<Plus size={18} />}
                            >
                                Add Product
                            </Button>
                        </>
                    )}
                </div>
            </div>

            {/* Search & Filter Bar */}
            <div className="card" style={{ marginBottom: 'var(--space-lg)', padding: 'var(--space-sm) var(--space-md)' }}>
                <div className="flex-between">
                    <div className="search-bar" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', flex: 1, maxWidth: '400px' }}>
                        <Search size={18} color="var(--text-muted)" />
                        <input
                            type="text"
                            placeholder="Search products..."
                            value={search}
                            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                            style={{ border: 'none', background: 'none', outline: 'none', width: '100%', color: 'var(--text-main)' }}
                        />
                    </div>
                    <div style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'center' }}>
                        {/* Status Filter */}
                        <select
                            value={statusFilter}
                            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                            className="form-input"
                            style={{ width: 'auto', padding: '6px 12px', fontSize: '0.85rem' }}
                        >
                            <option value="all">All Status</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>

                        {/* Category Filter */}
                        <select
                            value={categoryFilter}
                            onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
                            className="form-input"
                            style={{ width: 'auto', padding: '6px 12px', fontSize: '0.85rem', maxWidth: '180px' }}
                        >
                            <option value="">All Categories</option>
                            {categories.map((cat: any) => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                        </select>

                        <Button
                            variant="ghost"
                            style={{ border: '1px solid var(--border)' }}
                            onClick={() => { setSearch(''); setStatusFilter('all'); setCategoryFilter(''); setPage(1); }}
                        >
                            <X size={16} /> Clear
                        </Button>
                    </div>
                </div>
            </div>

            {/* Bulk Actions Bar */}
            {selectedIds.length > 0 && !isStoreAdmin && (
                <div className="card" style={{
                    marginBottom: 'var(--space-md)',
                    padding: 'var(--space-sm) var(--space-md)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-md)',
                    background: 'hsla(var(--primary-h), var(--primary-s), var(--primary-l), 0.05)',
                    border: '1px solid var(--primary)',
                }}>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{selectedIds.length} selected</span>
                    <div style={{ display: 'flex', gap: 'var(--space-xs)', marginLeft: 'auto' }}>
                        <Button variant="ghost" size="sm" onClick={() => handleBulkAction('activate')} leftIcon={<Eye size={14} />}>Activate</Button>
                        <Button variant="ghost" size="sm" onClick={() => handleBulkAction('deactivate')} leftIcon={<EyeOff size={14} />}>Deactivate</Button>
                        <Button variant="ghost" size="sm" onClick={() => handleBulkAction('feature')} leftIcon={<Star size={14} />}>Feature</Button>
                        <Button variant="ghost" size="sm" onClick={() => handleBulkAction('unfeature')} leftIcon={<StarOff size={14} />}>Unfeature</Button>
                        <Button variant="ghost" size="sm" onClick={() => handleBulkAction('delete')} style={{ color: 'var(--error)' }} leftIcon={<Trash2 size={14} />}>Delete</Button>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => setSelectedIds([])}>
                        <X size={16} />
                    </Button>
                </div>
            )}

            {/* Product Table */}
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                {isLoading ? (
                    <div className="flex-center" style={{ padding: 'var(--space-xl)' }}>
                        <Loader2 className="animate-spin" size={32} color="var(--primary)" />
                    </div>
                ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ backgroundColor: 'var(--bg-main)', borderBottom: '1px solid var(--border)' }}>
                                <th style={{ padding: 'var(--space-md)', width: '40px' }}>
                                    <button
                                        onClick={toggleSelectAll}
                                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-main)', display: 'flex' }}
                                    >
                                        {selectedIds.length === products.length && products.length > 0
                                            ? <CheckSquare size={18} color="var(--primary)" />
                                            : <Square size={18} />}
                                    </button>
                                </th>
                                <th style={{ padding: 'var(--space-md)' }}>Product</th>
                                <th>SKU</th>
                                <th>Category</th>
                                <th>Price</th>
                                <th>Stock</th>
                                <th>Status</th>
                                <th style={{ padding: 'var(--space-md)', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.length > 0 ? products.map((product: any) => (
                                <tr key={product.id} style={{ borderBottom: '1px solid var(--border)', transition: 'var(--transition)', background: selectedIds.includes(product.id) ? 'hsla(var(--primary-h), var(--primary-s), var(--primary-l), 0.03)' : 'transparent' }}>
                                    <td style={{ padding: 'var(--space-md)', width: '40px' }}>
                                        <button
                                            onClick={() => toggleSelect(product.id)}
                                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-main)', display: 'flex' }}
                                        >
                                            {selectedIds.includes(product.id)
                                                ? <CheckSquare size={18} color="var(--primary)" />
                                                : <Square size={18} />}
                                        </button>
                                    </td>
                                    <td style={{ padding: 'var(--space-md)' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                                            <div style={{ width: '40px', height: '40px', backgroundColor: 'var(--bg-main)', borderRadius: 'var(--radius-sm)', overflow: 'hidden', flexShrink: 0 }}>
                                                {resolveImg(product.images?.[0]?.url || product.images?.[0]) ?
                                                    <img src={resolveImg(product.images?.[0]?.url || product.images?.[0])!} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} /> :
                                                    <div className="flex-center" style={{ height: '100%' }}><Package size={20} color="var(--text-muted)" /></div>
                                                }
                                            </div>
                                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                <span style={{ fontWeight: 500 }}>{product.name}</span>
                                                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>ID: {product.id}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td><span style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{product.sku}</span></td>
                                    <td>{product.categories?.[0]?.name || 'Uncategorized'}</td>
                                    <td>
                                        <div>
                                            <span style={{ fontWeight: 600 }}>{formatPrice(product.price)}</span>
                                            {product.sale_price && (
                                                <span style={{ fontSize: '0.75rem', color: 'var(--success)', display: 'block' }}>
                                                    Sale: {formatPrice(product.sale_price)}
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td>
                                        <span style={{
                                            color: product.stock_quantity < (product.stock_threshold || 10) ? 'var(--error)' : product.stock_quantity < 30 ? 'var(--warning)' : 'var(--success)',
                                            fontWeight: 600,
                                        }}>
                                            {product.stock_quantity}
                                        </span>
                                    </td>
                                    <td>
                                        <span style={{
                                            padding: '2px 8px',
                                            borderRadius: 'var(--radius-full)',
                                            fontSize: '0.8rem',
                                            backgroundColor: product.is_active ? 'rgba(16,185,129,0.1)' : 'rgba(148,163,184,0.1)',
                                            color: product.is_active ? 'var(--success)' : 'var(--text-muted)'
                                        }}>
                                            {product.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                        {product.is_featured && (
                                            <Star size={12} style={{ marginLeft: '4px', color: 'var(--warning)', fill: 'var(--warning)' }} />
                                        )}
                                    </td>
                                    <td style={{ padding: 'var(--space-md)', textAlign: 'right' }}>
                                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-xs)' }}>
                                            <Button variant="ghost" size="sm" title="View in Shop" onClick={() => window.open(`/products/${product.slug}`, '_blank')}>
                                                <ExternalLink size={16} />
                                            </Button>
                                            {!isStoreAdmin && (
                                                <>
                                                    <Button variant="ghost" size="sm" title="Edit" onClick={() => navigate(`/admin/products/${product.id}/edit`)}>
                                                        <Edit size={16} />
                                                    </Button>
                                                    {deleteConfirm === product.id ? (
                                                        <div style={{ display: 'flex', gap: '2px', alignItems: 'center' }}>
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                style={{ color: 'var(--error)', fontSize: '0.75rem' }}
                                                                onClick={() => deleteMutation.mutate(product.id)}
                                                                isLoading={deleteMutation.isPending}
                                                            >
                                                                Confirm
                                                            </Button>
                                                            <Button variant="ghost" size="sm" onClick={() => setDeleteConfirm(null)}>
                                                                <X size={14} />
                                                            </Button>
                                                        </div>
                                                    ) : (
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            title="Delete"
                                                            style={{ color: 'var(--error)' }}
                                                            onClick={() => setDeleteConfirm(product.id)}
                                                        >
                                                            <Trash2 size={16} />
                                                        </Button>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={8} style={{ padding: 'var(--space-xl)', textAlign: 'center', color: 'var(--text-muted)' }}>No products found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}

                {/* Pagination */}
                {products.length > 0 && (
                    <div className="flex-between" style={{ padding: 'var(--space-md)', borderTop: '1px solid var(--border)' }}>
                        <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Showing {products.length} of {meta.total || products.length} products</span>
                        <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                            <button
                                className="btn btn-ghost"
                                style={{ border: '1px solid var(--border)' }}
                                disabled={page === 1}
                                onClick={() => setPage(p => p - 1)}
                            >
                                Previous
                            </button>
                            <span className="flex-center" style={{ padding: '0 var(--space-md)', fontSize: '0.9rem' }}>
                                Page {page} of {meta.last_page || 1}
                            </span>
                            <button
                                className="btn btn-ghost"
                                style={{ border: '1px solid var(--border)' }}
                                disabled={page >= (meta.last_page || 1)}
                                onClick={() => setPage(p => p + 1)}
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProductList;
