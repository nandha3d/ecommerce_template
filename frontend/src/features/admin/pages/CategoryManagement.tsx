import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../../services/adminService';
import {
    Plus,
    Edit,
    Trash2,
    Loader2,
    Folder,
    Search,
    MoreHorizontal,
    CheckCircle2,
    XCircle
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { CategoryFormModal } from '../components/modals/CategoryFormModal';
import { toast } from 'react-hot-toast';

const CategoryManagement: React.FC = () => {
    const queryClient = useQueryClient();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<any>(null);
    const [search, setSearch] = useState('');

    const { data, isLoading } = useQuery({
        queryKey: ['admin-categories'],
        queryFn: adminService.getCategories
    });

    const categories = data?.data?.data || [];

    // Simple filter
    const filteredCategories = categories.filter((cat: any) =>
        cat.name.toLowerCase().includes(search.toLowerCase())
    );

    const deleteMutation = useMutation({
        mutationFn: adminService.deleteCategory,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
            toast.success('Category deleted successfully');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to delete category');
        }
    });

    const handleEdit = (category: any) => {
        setSelectedCategory(category);
        setIsModalOpen(true);
    };

    const handleDelete = (id: number) => {
        if (window.confirm('Are you sure you want to delete this category? Products in this category will become uncategorized.')) {
            deleteMutation.mutate(id);
        }
    };

    const handleAddNew = () => {
        setSelectedCategory(null);
        setIsModalOpen(true);
    };

    return (
        <div>
            <div className="flex-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-text-main">Categories</h1>
                    <p className="text-text-muted">Manage product categories and hierarchy</p>
                </div>
                <Button onClick={handleAddNew} leftIcon={<Plus size={18} />}>
                    Add Category
                </Button>
            </div>

            <div className="card mb-6">
                <div className="flex items-center gap-2">
                    <Search size={18} className="text-text-muted" />
                    <input
                        type="text"
                        placeholder="Search categories..."
                        className="form-input border-none bg-transparent"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                {isLoading ? (
                    <div className="flex-center p-12">
                        <Loader2 className="animate-spin" size={32} color="var(--primary)" />
                    </div>
                ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ backgroundColor: 'var(--bg-main)', borderBottom: '1px solid var(--border)' }}>
                                <th style={{ padding: 'var(--space-md)', textAlign: 'left' }}>icon</th>
                                <th style={{ padding: 'var(--space-md)', textAlign: 'left' }}>Name</th>
                                <th style={{ padding: 'var(--space-md)', textAlign: 'left' }}>Slug</th>
                                <th style={{ padding: 'var(--space-md)', textAlign: 'left' }}>Parent</th>
                                <th style={{ padding: 'var(--space-md)', textAlign: 'left' }}>Status</th>
                                <th style={{ padding: 'var(--space-md)', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredCategories.length > 0 ? filteredCategories.map((cat: any) => (
                                <tr key={cat.id} style={{ borderBottom: '1px solid var(--border)' }}>
                                    <td style={{ padding: 'var(--space-md)' }}>
                                        <div style={{ width: '32px', height: '32px', background: 'var(--bg-sidebar)', borderRadius: '4px' }} className="flex-center">
                                            {cat.image_url ? (
                                                <img src={cat.image_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '4px' }} />
                                            ) : (
                                                <Folder size={16} className="text-text-muted" />
                                            )}
                                        </div>
                                    </td>
                                    <td style={{ padding: 'var(--space-md)', fontWeight: 500 }}>{cat.name}</td>
                                    <td style={{ padding: 'var(--space-md)', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{cat.slug}</td>
                                    <td style={{ padding: 'var(--space-md)' }}>
                                        {cat.parent ? (
                                            <span style={{ fontSize: '0.85rem' }}>{cat.parent.name}</span>
                                        ) : (
                                            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Top Level</span>
                                        )}
                                    </td>
                                    <td style={{ padding: 'var(--space-md)' }}>
                                        {cat.is_active ? (
                                            <div className="flex items-center gap-1 text-success" style={{ fontSize: '0.85rem' }}>
                                                <CheckCircle2 size={14} /> Active
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-1 text-text-muted" style={{ fontSize: '0.85rem' }}>
                                                <XCircle size={14} /> Inactive
                                            </div>
                                        )}
                                    </td>
                                    <td style={{ padding: 'var(--space-md)', textAlign: 'right' }}>
                                        <div className="flex justify-end gap-2">
                                            <Button variant="ghost" size="sm" onClick={() => handleEdit(cat)}>
                                                <Edit size={16} />
                                            </Button>
                                            <Button variant="ghost" size="sm" style={{ color: 'var(--error)' }} onClick={() => handleDelete(cat.id)}>
                                                <Trash2 size={16} />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={6} style={{ padding: 'var(--space-xl)', textAlign: 'center', color: 'var(--text-muted)' }}>
                                        No categories found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            <CategoryFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                initialData={selectedCategory}
            />
        </div>
    );
};

export default CategoryManagement;
