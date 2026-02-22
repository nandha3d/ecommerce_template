import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../../services/adminService';
import {
    Plus,
    Edit,
    Trash2,
    Loader2,
    Tag,
    CheckCircle2,
    XCircle,
    Calendar,
    Percent,
    DollarSign,
    Zap,
    Users,
    Info
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { PriceOfferFormModal } from '../components/modals/PriceOfferFormModal';
import { toast } from 'react-hot-toast';
import { useGlobalization } from '../../../context/GlobalizationContext';

const PricingPage: React.FC = () => {
    const queryClient = useQueryClient();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedOffer, setSelectedOffer] = useState<any>(null);
    const { formatPrice } = useGlobalization();

    const { data, isLoading } = useQuery({
        queryKey: ['admin-price-offers'],
        queryFn: adminService.getPriceOffers,
    });

    const offers: any[] = data?.data?.data || [];

    const deleteMutation = useMutation({
        mutationFn: adminService.deletePriceOffer,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-price-offers'] });
            toast.success('Offer deleted successfully');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to delete offer');
        }
    });

    const handleEdit = (offer: any) => {
        setSelectedOffer(offer);
        setIsModalOpen(true);
    };

    const handleDelete = (id: number) => {
        if (window.confirm('Are you sure you want to delete this offer?')) {
            deleteMutation.mutate(id);
        }
    };

    const handleAddNew = () => {
        setSelectedOffer(null);
        setIsModalOpen(true);
    };

    const getOfferIcon = (type: string) => {
        switch (type) {
            case 'flash_sale': return <Zap size={18} />;
            case 'bulk_discount': return <Users size={18} />;
            case 'bogo': return <Tag size={18} />;
            default: return <Percent size={18} />;
        }
    };

    return (
        <div>
            <div className="flex-between mb-8">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-primary/10 rounded-xl text-primary">
                        <DollarSign size={28} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-text-main">Pricing Rules & Offers</h1>
                        <p className="text-text-muted">Manage dynamic discounts, flash sales, and special offers</p>
                    </div>
                </div>
                <Button onClick={handleAddNew} leftIcon={<Plus size={18} />}>
                    New Offer
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {isLoading ? (
                    <div className="col-span-full flex-center p-12">
                        <Loader2 className="animate-spin" size={32} color="var(--primary)" />
                    </div>
                ) : offers.length > 0 ? (
                    offers.map((offer: any) => (
                        <div key={offer.id} className="card hover:border-primary/50 transition-colors flex flex-col">
                            <div className="flex-between mb-4">
                                <div className={`p-2 rounded-lg ${offer.is_active ? 'bg-primary/10 text-primary' : 'bg-bg-main text-text-muted'}`}>
                                    {getOfferIcon(offer.type)}
                                </div>
                                <div className="flex gap-1">
                                    <Button variant="ghost" size="sm" onClick={() => handleEdit(offer)}>
                                        <Edit size={16} />
                                    </Button>
                                    <Button variant="ghost" size="sm" className="text-error" onClick={() => handleDelete(offer.id)}>
                                        <Trash2 size={16} />
                                    </Button>
                                </div>
                            </div>

                            <div className="flex-1">
                                <h3 className="font-bold text-text-main mb-1 truncate">{offer.name}</h3>
                                <div className="flex items-center gap-2 mb-3">
                                    <div className="text-2xl font-bold text-primary">
                                        {offer.discount_type === 'percentage' ? `${offer.discount_value}%` : formatPrice(offer.discount_value)}
                                        <span className="text-xs text-text-muted font-normal ml-1">OFF</span>
                                    </div>
                                    <div className="badge badge-outline capitalize text-[10px]">
                                        {offer.type.replace('_', ' ')}
                                    </div>
                                </div>

                                <div className="space-y-2 text-sm text-text-secondary">
                                    <div className="flex items-center gap-2">
                                        <Calendar size={14} className="text-text-muted" />
                                        <span>
                                            {offer.starts_at ? new Date(offer.starts_at).toLocaleDateString() : 'No start'}
                                            -
                                            {offer.ends_at ? new Date(offer.ends_at).toLocaleDateString() : 'No end'}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Info size={14} className="text-text-muted" />
                                        <span>{offer.products?.length || 0} Products applied</span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 pt-4 border-t border-border flex justify-between items-center">
                                <div className="text-xs text-text-muted">
                                    {offer.min_order_amount > 0 ? `Min Order: ${formatPrice(offer.min_order_amount)}` : 'No min order'}
                                </div>
                                {offer.is_active ?
                                    <span className="text-success text-xs font-semibold flex items-center gap-1"><CheckCircle2 size={14} /> Active</span> :
                                    <span className="text-text-muted text-xs font-semibold flex items-center gap-1"><XCircle size={14} /> Inactive</span>
                                }
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="col-span-full card p-12 text-center text-text-muted border-dashed">
                        <Tag size={48} className="mx-auto mb-4 opacity-20" />
                        <h3 className="text-lg font-medium text-text-main mb-2">No active offers</h3>
                        <p className="max-w-md mx-auto mb-6">Create discounts and promotional offers to boost your sales during specific periods.</p>
                        <Button onClick={handleAddNew} leftIcon={<Plus size={18} />}>
                            Create First Offer
                        </Button>
                    </div>
                )}
            </div>

            <PriceOfferFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                initialData={selectedOffer}
            />
        </div>
    );
};

export default PricingPage;
