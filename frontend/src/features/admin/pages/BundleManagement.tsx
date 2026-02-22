import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../../services/adminService';
import {
    Plus,
    Edit,
    Trash2,
    Loader2,
    Package,
    CheckCircle2,
    XCircle,
    Calendar,
    ArrowRight
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { BundleFormModal } from '../components/modals/BundleFormModal';
import { toast } from 'react-hot-toast';
import { useGlobalization } from '../../../context/GlobalizationContext';

const BundleManagement: React.FC = () => {
    const queryClient = useQueryClient();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedBundle, setSelectedBundle] = useState<any>(null);
    const { formatPrice } = useGlobalization();

    const { data, isLoading } = useQuery({
        queryKey: ['admin-bundles'],
        queryFn: adminService.getBundles,
    });

    const bundles: any[] = data?.data?.data || [];

    const deleteMutation = useMutation({
        mutationFn: adminService.deleteBundle,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-bundles'] });
            toast.success('Bundle deleted successfully');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to delete bundle');
        }
    });

    const handleEdit = (bundle: any) => {
        setSelectedBundle(bundle);
        setIsModalOpen(true);
    };

    const handleDelete = (id: number) => {
        if (window.confirm('Are you sure you want to delete this bundle?')) {
            deleteMutation.mutate(id);
        }
    };

    const handleAddNew = () => {
        setSelectedBundle(null);
        setIsModalOpen(true);
    };

    return (
        <div>
            <div className="flex-between mb-8">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-primary/10 rounded-xl text-primary">
                        <Package size={28} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-text-main">Product Bundles</h1>
                        <p className="text-text-muted">Create kits of multiple products with special pricing</p>
                    </div>
                </div>
                <Button onClick={handleAddNew} leftIcon={<Plus size={18} />}>
                    New Bundle
                </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {isLoading ? (
                    <div className="col-span-full flex-center p-12">
                        <Loader2 className="animate-spin" size={32} color="var(--primary)" />
                    </div>
                ) : bundles.length > 0 ? (
                    bundles.map((bundle: any) => (
                        <div key={bundle.id} className="card group hover:border-primary/50 transition-colors">
                            <div className="flex gap-4">
                                <div className="w-24 h-24 rounded-lg bg-bg-main border border-border overflow-hidden flex-shrink-0">
                                    {bundle.image ? (
                                        <img src={bundle.image} alt={bundle.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-text-muted">
                                            <Package size={32} />
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex-between items-start">
                                        <div>
                                            <h3 className="font-bold text-text-main truncate">{bundle.name}</h3>
                                            <p className="text-xs text-text-muted truncate mb-2">{bundle.slug}</p>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Button variant="ghost" size="sm" onClick={() => handleEdit(bundle)}>
                                                <Edit size={16} />
                                            </Button>
                                            <Button variant="ghost" size="sm" className="text-error" onClick={() => handleDelete(bundle.id)}>
                                                <Trash2 size={16} />
                                            </Button>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 text-sm mb-3">
                                        <div className="text-lg font-bold text-primary">{formatPrice(bundle.bundle_price)}</div>
                                        <div className="text-xs text-text-muted line-through">{formatPrice(bundle.regular_price)}</div>
                                        <div className="badge badge-success text-[10px] py-0 px-1">SAVE {bundle.savings_percent}%</div>
                                    </div>

                                    <div className="flex items-center gap-4 text-xs text-text-secondary">
                                        <div className="flex items-center gap-1">
                                            <Package size={14} /> {bundle.items?.length || 0} Products
                                        </div>
                                        {bundle.starts_at && (
                                            <div className="flex items-center gap-1">
                                                <Calendar size={14} /> {new Date(bundle.starts_at).toLocaleDateString()}
                                            </div>
                                        )}
                                        <div className="flex items-center gap-1 ml-auto">
                                            {bundle.is_active ?
                                                <span className="text-success flex items-center gap-0.5"><CheckCircle2 size={12} /> Active</span> :
                                                <span className="text-text-muted flex items-center gap-0.5"><XCircle size={12} /> Inactive</span>
                                            }
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 pt-4 border-t border-border">
                                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
                                    {bundle.items?.map((item: any, idx: number) => (
                                        <React.Fragment key={item.id}>
                                            <div className="flex-shrink-0 text-[10px] font-medium px-2 py-1 bg-bg-main border border-border rounded">
                                                {item.quantity}x {item.product?.name}
                                            </div>
                                            {idx < bundle.items.length - 1 && <ArrowRight size={10} className="text-text-muted shrink-0" />}
                                        </React.Fragment>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="col-span-full card p-12 text-center text-text-muted border-dashed">
                        <Package size={48} className="mx-auto mb-4 opacity-20" />
                        <h3 className="text-lg font-medium text-text-main mb-2">No bundles found</h3>
                        <p className="max-w-md mx-auto mb-6">Create your first product bundle to offer special pricing on kit combinations.</p>
                        <Button onClick={handleAddNew} leftIcon={<Plus size={18} />}>
                            Create New Bundle
                        </Button>
                    </div>
                )}
            </div>

            <BundleFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                initialData={selectedBundle}
            />
        </div>
    );
};

export default BundleManagement;
