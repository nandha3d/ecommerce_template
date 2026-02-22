import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../../services/adminService';
import {
    Plus,
    Edit,
    Trash2,
    Loader2,
    Settings2,
    CheckCircle2,
    XCircle,
    Info
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { AttributeFormModal } from '../components/modals/AttributeFormModal';
import { toast } from 'react-hot-toast';

const AttributeList: React.FC = () => {
    const queryClient = useQueryClient();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedAttribute, setSelectedAttribute] = useState<any>(null);

    const { data, isLoading } = useQuery({
        queryKey: ['admin-attributes'],
        queryFn: adminService.getAttributes,
    });

    const attributes: any[] = data?.data?.data || [];

    const deleteMutation = useMutation({
        mutationFn: adminService.deleteAttribute,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-attributes'] });
            toast.success('Attribute deleted successfully');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to delete attribute');
        }
    });

    const handleEdit = (attr: any) => {
        setSelectedAttribute(attr);
        setIsModalOpen(true);
    };

    const handleDelete = (id: number) => {
        if (window.confirm('Are you sure you want to delete this attribute? This will remove it from all products and variants.')) {
            deleteMutation.mutate(id);
        }
    };

    const handleAddNew = () => {
        setSelectedAttribute(null);
        setIsModalOpen(true);
    };

    return (
        <div>
            <div className="flex-between mb-6">
                <div className="flex items-center gap-3">
                    <Settings2 size={24} color="var(--primary)" />
                    <div>
                        <h1 className="text-2xl font-bold text-text-main">Product Attributes</h1>
                        <p className="text-text-muted">Manage global variants like Size, Color, and Material</p>
                    </div>
                </div>
                <Button onClick={handleAddNew} leftIcon={<Plus size={18} />}>
                    Add Attribute
                </Button>
            </div>

            <div className="card mb-6 bg-primary/5 border-primary/20 flex items-start gap-3 p-4">
                <Info size={20} className="text-primary mt-0.5" />
                <p className="text-sm text-text-secondary">
                    Attributes are used to create product variants. Each attribute can have multiple options (swatches) with individual price modifiers.
                </p>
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
                                <th style={{ padding: 'var(--space-md)', textAlign: 'left' }}>Attribute Name</th>
                                <th style={{ padding: 'var(--space-md)', textAlign: 'left' }}>Slug</th>
                                <th style={{ padding: 'var(--space-md)', textAlign: 'left' }}>Type</th>
                                <th style={{ padding: 'var(--space-md)', textAlign: 'left' }}>Options</th>
                                <th style={{ padding: 'var(--space-md)', textAlign: 'left' }}>Status</th>
                                <th style={{ padding: 'var(--space-md)', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {attributes.length > 0 ? attributes.map((attr: any) => (
                                <tr key={attr.id} style={{ borderBottom: '1px solid var(--border)' }}>
                                    <td style={{ padding: 'var(--space-md)', fontWeight: 500 }}>{attr.name}</td>
                                    <td style={{ padding: 'var(--space-md)', fontFamily: 'monospace', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{attr.slug}</td>
                                    <td style={{ padding: 'var(--space-md)' }}>
                                        <span className="badge badge-outline capitalize">
                                            {attr.type}
                                        </span>
                                    </td>
                                    <td style={{ padding: 'var(--space-md)' }}>
                                        <div className="flex items-center gap-1">
                                            <span className="font-semibold">{attr.options_count}</span>
                                            <span className="text-text-muted text-xs">options</span>
                                        </div>
                                    </td>
                                    <td style={{ padding: 'var(--space-md)' }}>
                                        {attr.is_active ? (
                                            <div className="flex items-center gap-1 text-success text-sm">
                                                <CheckCircle2 size={16} /> Active
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-1 text-text-muted text-sm">
                                                <XCircle size={16} /> Inactive
                                            </div>
                                        )}
                                    </td>
                                    <td style={{ padding: 'var(--space-md)', textAlign: 'right' }}>
                                        <div className="flex justify-end gap-2">
                                            <Button variant="ghost" size="sm" onClick={() => handleEdit(attr)}>
                                                <Edit size={16} />
                                            </Button>
                                            <Button variant="ghost" size="sm" style={{ color: 'var(--error)' }} onClick={() => handleDelete(attr.id)}>
                                                <Trash2 size={16} />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={6} style={{ padding: 'var(--space-xl)', textAlign: 'center', color: 'var(--text-muted)' }}>
                                        No attributes found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            <AttributeFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                initialData={selectedAttribute}
            />
        </div>
    );
};

export default AttributeList;
