import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../../services/adminService';
import {
    Plus,
    Edit,
    Trash2,
    Loader2,
    Search,
    CheckCircle2,
    XCircle,
    Award
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { BrandFormModal } from '../components/modals/BrandCreateModal';
import { toast } from 'react-hot-toast';

const BrandManagement: React.FC = () => {
    const queryClient = useQueryClient();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedBrand, setSelectedBrand] = useState<any>(null);
    const [search, setSearch] = useState('');

    const { data, isLoading } = useQuery({
        queryKey: ['admin-brands'],
        queryFn: adminService.getBrands
    });

    const brands = data?.data?.data || [];

    const filteredBrands = brands.filter((brand: any) =>
        brand.name.toLowerCase().includes(search.toLowerCase())
    );

    const deleteMutation = useMutation({
        mutationFn: adminService.deleteBrand,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-brands'] });
            toast.success('Brand deleted successfully');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to delete brand');
        }
    });

    const handleEdit = (brand: any) => {
        setSelectedBrand(brand);
        setIsModalOpen(true);
    };

    const handleDelete = (id: number) => {
        if (window.confirm('Are you sure you want to delete this brand?')) {
            deleteMutation.mutate(id);
        }
    };

    const handleAddNew = () => {
        setSelectedBrand(null);
        setIsModalOpen(true);
    };

    return (
        <div>
            <div className="flex-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-text-main">Brands</h1>
                    <p className="text-text-muted">Manage product brands and logos</p>
                </div>
                <Button onClick={handleAddNew} leftIcon={<Plus size={18} />}>
                    Add Brand
                </Button>
            </div>

            <div className="card mb-6">
                <div className="flex items-center gap-2">
                    <Search size={18} className="text-text-muted" />
                    <input
                        type="text"
                        placeholder="Search brands..."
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
                                <th style={{ padding: 'var(--space-md)', textAlign: 'left' }}>Logo</th>
                                <th style={{ padding: 'var(--space-md)', textAlign: 'left' }}>Name</th>
                                <th style={{ padding: 'var(--space-md)', textAlign: 'left' }}>Slug</th>
                                <th style={{ padding: 'var(--space-md)', textAlign: 'left' }}>Status</th>
                                <th style={{ padding: 'var(--space-md)', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredBrands.length > 0 ? filteredBrands.map((brand: any) => (
                                <tr key={brand.id} style={{ borderBottom: '1px solid var(--border)' }}>
                                    <td style={{ padding: 'var(--space-md)' }}>
                                        <div style={{ width: '32px', height: '32px', background: 'var(--bg-sidebar)', borderRadius: '4px' }} className="flex-center">
                                            {brand.logo_url ? (
                                                <img src={brand.logo_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: '4px' }} />
                                            ) : (
                                                <Award size={16} className="text-text-muted" />
                                            )}
                                        </div>
                                    </td>
                                    <td style={{ padding: 'var(--space-md)', fontWeight: 500 }}>{brand.name}</td>
                                    <td style={{ padding: 'var(--space-md)', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{brand.slug}</td>
                                    <td style={{ padding: 'var(--space-md)' }}>
                                        {brand.is_active ? (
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
                                            <Button variant="ghost" size="sm" onClick={() => handleEdit(brand)}>
                                                <Edit size={16} />
                                            </Button>
                                            <Button variant="ghost" size="sm" style={{ color: 'var(--error)' }} onClick={() => handleDelete(brand.id)}>
                                                <Trash2 size={16} />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={5} style={{ padding: 'var(--space-xl)', textAlign: 'center', color: 'var(--text-muted)' }}>
                                        No brands found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            <BrandFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                initialData={selectedBrand}
            />
        </div>
    );
};

export default BrandManagement;
