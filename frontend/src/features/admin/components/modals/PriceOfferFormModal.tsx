import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X, Info, Calendar, Percent, Tag } from 'lucide-react';
import { adminService } from '../../../../services/adminService';
import { Button } from '../../../../components/ui/Button';
import { ProductSearchInput } from '../ProductSearchInput';
import { toast } from 'react-hot-toast';
import { useGlobalization } from '../../../../context/GlobalizationContext';

interface PriceOfferFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialData?: any;
}

export const PriceOfferFormModal: React.FC<PriceOfferFormModalProps> = ({
    isOpen,
    onClose,
    initialData
}) => {
    const queryClient = useQueryClient();
    const isEdit = !!initialData;
    const { formatPrice, currency } = useGlobalization();

    const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm({
        defaultValues: {
            name: '',
            slug: '',
            description: '',
            type: 'percentage',
            discount_type: 'percentage',
            discount_value: 0,
            starts_at: '',
            ends_at: '',
            is_active: true,
            min_order_amount: 0,
            max_uses: null,
            product_ids: [] as number[],
            applied_products: [] as any[] // For UI only
        }
    });

    const appliedProducts = watch('applied_products');
    const discountType = watch('discount_type');
    const offerType = watch('type');

    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                reset({
                    name: initialData.name,
                    slug: initialData.slug,
                    description: initialData.description || '',
                    type: initialData.type,
                    discount_type: initialData.discount_type,
                    discount_value: initialData.discount_value,
                    starts_at: initialData.starts_at ? new Date(initialData.starts_at).toISOString().split('T')[0] : '',
                    ends_at: initialData.ends_at ? new Date(initialData.ends_at).toISOString().split('T')[0] : '',
                    is_active: initialData.is_active ?? true,
                    min_order_amount: initialData.min_order_amount || 0,
                    max_uses: initialData.max_uses,
                    product_ids: initialData.products?.map((p: any) => p.id) || [],
                    applied_products: initialData.products || []
                });
            } else {
                reset({
                    name: '',
                    slug: '',
                    description: '',
                    type: 'percentage',
                    discount_type: 'percentage',
                    discount_value: 0,
                    starts_at: '',
                    ends_at: '',
                    is_active: true,
                    min_order_amount: 0,
                    max_uses: null,
                    product_ids: [],
                    applied_products: []
                });
            }
        }
    }, [isOpen, initialData, reset]);

    const mutation = useMutation({
        mutationFn: (data: any) => {
            const payload = {
                ...data,
                product_ids: data.applied_products.map((p: any) => p.id)
            };
            delete payload.applied_products;

            if (isEdit) {
                return adminService.updatePriceOffer(initialData.id, payload);
            }
            return adminService.createPriceOffer(payload);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-price-offers'] });
            toast.success(isEdit ? 'Offer updated successfully' : 'Offer created successfully');
            onClose();
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to save offer');
        }
    });

    const handleProductSelect = (product: any) => {
        if (!appliedProducts.find(p => p.id === product.id)) {
            setValue('applied_products', [...appliedProducts, product]);
        }
    };

    const removeProduct = (productId: number) => {
        setValue('applied_products', appliedProducts.filter(p => p.id !== productId));
    };

    const onSubmit = (data: any) => {
        mutation.mutate(data);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-surface rounded-lg shadow-xl w-full max-w-3xl border border-border flex flex-col max-h-[90vh]">
                <div className="flex items-center justify-between p-4 border-b border-border">
                    <h3 className="text-lg font-semibold text-text-main flex items-center gap-2">
                        <Tag size={20} className="text-primary" />
                        {isEdit ? 'Edit Price Offer' : 'Create New Offer'}
                    </h3>
                    <button onClick={onClose} className="text-text-muted hover:text-text-main">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="overflow-y-auto flex-1 p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-sm font-medium text-text-secondary">Offer Name *</label>
                            <input
                                {...register('name', { required: 'Name is required' })}
                                className="form-input"
                                placeholder="e.g. Flash Sale March"
                                onChange={(e) => {
                                    register('name').onChange(e);
                                    if (!isEdit) {
                                        setValue('slug', e.target.value.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, ''));
                                    }
                                }}
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-medium text-text-secondary">Slug *</label>
                            <input
                                {...register('slug', { required: 'Slug is required' })}
                                className="form-input"
                                placeholder="flash-sale-march"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-1">
                            <label className="text-sm font-medium text-text-secondary">Offer Type</label>
                            <select {...register('type')} className="form-input">
                                <option value="percentage">Percentage Discount</option>
                                <option value="fixed">Fixed Amount Off</option>
                                <option value="flash_sale">Flash Sale</option>
                                <option value="bulk_discount">Bulk Discount</option>
                                <option value="bogo">BOGO (Buy X Get Y)</option>
                            </select>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-medium text-text-secondary">Discount Method</label>
                            <select {...register('discount_type')} className="form-input">
                                <option value="percentage">Percentage (%)</option>
                                <option value="fixed">Fixed Amount ({currency.symbol})</option>
                            </select>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-medium text-text-secondary">
                                Value {discountType === 'percentage' ? '(%)' : `(${currency.symbol})`} *
                            </label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">
                                    {discountType === 'percentage' ? <Percent size={14} /> : currency.symbol}
                                </span>
                                <input
                                    type="number"
                                    {...register('discount_value', { required: true, min: 0 })}
                                    className="form-input pl-8"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-sm font-medium text-text-secondary flex items-center gap-1">
                                <Calendar size={14} /> Start Date
                            </label>
                            <input type="date" {...register('starts_at')} className="form-input" />
                        </div>
                        <div className="space-y-1">
                            <label className="text-sm font-medium text-text-secondary flex items-center gap-1">
                                <Calendar size={14} /> End Date
                            </label>
                            <input type="date" {...register('ends_at')} className="form-input" />
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-4 p-4 bg-bg-main rounded-lg border border-border">
                        <div className="flex items-center gap-2">
                            <input type="checkbox" {...register('is_active')} id="offer_active" />
                            <label htmlFor="offer_active" className="text-sm font-medium">Active</label>
                        </div>
                        <div className="flex items-center gap-2">
                            <label className="text-sm text-text-secondary">Min Order ({currency.symbol}):</label>
                            <input type="number" {...register('min_order_amount')} className="form-input w-24 py-1" />
                        </div>
                        <div className="flex items-center gap-2">
                            <label className="text-sm text-text-secondary">Max Uses:</label>
                            <input type="number" {...register('max_uses')} className="form-input w-24 py-1" placeholder="∞" />
                        </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-border">
                        <div className="flex-between">
                            <h4 className="font-semibold text-text-main flex items-center gap-2">
                                <Tag size={18} className="text-primary" />
                                Applies to Products
                            </h4>
                            <div className="w-64">
                                <ProductSearchInput
                                    onSelect={handleProductSelect}
                                    placeholder="Search to add products..."
                                />
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {appliedProducts.map((p: any) => (
                                <div key={p.id} className="flex items-center gap-2 px-3 py-1.5 bg-surface border border-border rounded-full text-sm group">
                                    <span className="max-w-[150px] truncate">{p.name}</span>
                                    <button
                                        type="button"
                                        onClick={() => removeProduct(p.id)}
                                        className="text-text-muted hover:text-error"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                            ))}
                            {appliedProducts.length === 0 && (
                                <div className="w-full py-6 text-center text-text-muted text-sm border-2 border-dashed border-border rounded-lg">
                                    This offer applies to all products if none are selected.
                                </div>
                            )}
                        </div>
                        {appliedProducts.length > 0 && (
                            <p className="text-xs text-text-muted italic flex items-center gap-1">
                                <Info size={12} /> This offer will only apply to the selected {appliedProducts.length} products.
                            </p>
                        )}
                    </div>
                </form>

                <div className="p-4 border-t border-border flex justify-end gap-3">
                    <Button variant="ghost" type="button" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" onClick={handleSubmit(onSubmit)} isLoading={mutation.isPending}>
                        {isEdit ? 'Update Offer' : 'Create Offer'}
                    </Button>
                </div>
            </div>
        </div>
    );
};
