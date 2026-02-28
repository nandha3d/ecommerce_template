import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X, Info, Loader2 } from 'lucide-react';
import { adminService } from '../../../../services/adminService';
import { Button } from '../../../../components/ui/Button';
import { Modal } from '../../../../components/ui/Modal';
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
    const { currency } = useGlobalization();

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
            max_uses: null as number | null,
            product_ids: [] as number[],
            applied_products: [] as any[]
        }
    });

    const appliedProducts = watch('applied_products');
    const discountType = watch('discount_type');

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
                    name: '', slug: '', description: '',
                    type: 'percentage', discount_type: 'percentage', discount_value: 0,
                    starts_at: '', ends_at: '', is_active: true,
                    min_order_amount: 0, max_uses: null,
                    product_ids: [], applied_products: []
                });
            }
        }
    }, [isOpen, initialData, reset]);

    const mutation = useMutation({
        mutationFn: (data: any) => {
            const payload = { ...data, product_ids: data.applied_products.map((p: any) => p.id) };
            delete payload.applied_products;
            if (isEdit) return adminService.updatePriceOffer(initialData.id, payload);
            return adminService.createPriceOffer(payload);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-price-offers'] });
            toast.success(isEdit ? 'Offer updated' : 'Offer created');
            onClose();
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to save offer');
        }
    });

    const handleProductSelect = (product: any) => {
        if (!appliedProducts.find((p: any) => p.id === product.id)) {
            setValue('applied_products', [...appliedProducts, product]);
        }
    };

    const removeProduct = (productId: number) => {
        setValue('applied_products', appliedProducts.filter((p: any) => p.id !== productId));
    };

    const onSubmit = (data: any) => mutation.mutate(data);

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Price Offer' : 'Create New Offer'} maxWidth="3xl">
            <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
                {/* Name + Slug */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                        <label className="label">Offer Name *</label>
                        <input
                            {...register('name', { required: 'Name is required' })}
                            className="form-input"
                            placeholder="e.g. Flash Sale March"
                        />
                        {errors.name && <span style={{ fontSize: '0.75rem', color: 'var(--error)' }}>{errors.name.message}</span>}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                        <label className="label">Slug *</label>
                        <input
                            {...register('slug', { required: 'Slug is required' })}
                            className="form-input"
                            placeholder="flash-sale-march"
                        />
                    </div>
                </div>

                {/* Type + Discount */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--space-md)' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                        <label className="label">Offer Type</label>
                        <select {...register('type')} className="form-input">
                            <option value="percentage">Percentage Discount</option>
                            <option value="fixed">Fixed Amount Off</option>
                            <option value="flash_sale">Flash Sale</option>
                            <option value="bulk_discount">Bulk Discount</option>
                            <option value="bogo">BOGO (Buy X Get Y)</option>
                        </select>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                        <label className="label">Discount Method</label>
                        <select {...register('discount_type')} className="form-input">
                            <option value="percentage">Percentage (%)</option>
                            <option value="fixed">Fixed Amount ({currency.symbol})</option>
                        </select>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                        <label className="label">
                            Value {discountType === 'percentage' ? '(%)' : `(${currency.symbol})`} *
                        </label>
                        <input
                            type="number"
                            step="0.01"
                            {...register('discount_value', { required: true, min: 0 })}
                            className="form-input"
                            placeholder="0"
                        />
                    </div>
                </div>

                {/* Dates */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                        <label className="label">Start Date</label>
                        <input type="date" {...register('starts_at')} className="form-input" />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                        <label className="label">End Date</label>
                        <input type="date" {...register('ends_at')} className="form-input" />
                    </div>
                </div>

                {/* Flags */}
                <div style={{
                    display: 'flex', flexWrap: 'wrap', gap: 'var(--space-lg)',
                    padding: 'var(--space-md) var(--space-lg)',
                    background: 'var(--bg-main)',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--border)',
                }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.875rem' }}>
                        <input type="checkbox" {...register('is_active')} style={{ accentColor: 'var(--primary)', width: '16px', height: '16px' }} />
                        Active
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem' }}>
                        Min Order ({currency.symbol}):
                        <input type="number" {...register('min_order_amount')} className="form-input" style={{ width: '90px', padding: '4px 8px' }} />
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem' }}>
                        Max Uses:
                        <input type="number" {...register('max_uses')} className="form-input" style={{ width: '90px', padding: '4px 8px' }} placeholder="∞" />
                    </label>
                </div>

                {/* Product targets */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <h4 style={{ margin: 0, fontWeight: 600, fontSize: '0.95rem' }}>Applies to Products</h4>
                        <div style={{ width: '250px' }}>
                            <ProductSearchInput onSelect={handleProductSelect} placeholder="Search to add..." />
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {appliedProducts.map((p: any) => (
                            <div key={p.id} style={{
                                display: 'flex', alignItems: 'center', gap: '8px',
                                padding: '4px 12px',
                                background: 'var(--bg-surface)',
                                border: '1px solid var(--border)',
                                borderRadius: '999px',
                                fontSize: '0.85rem',
                            }}>
                                <span style={{ maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</span>
                                <button
                                    type="button"
                                    onClick={() => removeProduct(p.id)}
                                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 0, display: 'flex' }}
                                >
                                    <X size={14} />
                                </button>
                            </div>
                        ))}
                        {appliedProducts.length === 0 && (
                            <div style={{
                                width: '100%', padding: 'var(--space-lg)', textAlign: 'center',
                                color: 'var(--text-muted)', fontSize: '0.85rem',
                                border: '2px dashed var(--border)', borderRadius: 'var(--radius-lg)',
                            }}>
                                This offer applies to all products if none are selected.
                            </div>
                        )}
                    </div>

                    {appliedProducts.length > 0 && (
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Info size={12} /> This offer will only apply to the selected {appliedProducts.length} products.
                        </p>
                    )}
                </div>

                {/* Footer */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-md)', paddingTop: 'var(--space-sm)' }}>
                    <Button variant="outline" type="button" onClick={onClose}>Cancel</Button>
                    <Button type="submit" disabled={mutation.isPending}>
                        {mutation.isPending ? <Loader2 size={16} className="animate-spin" style={{ marginRight: '8px' }} /> : null}
                        {isEdit ? 'Update Offer' : 'Create Offer'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};
