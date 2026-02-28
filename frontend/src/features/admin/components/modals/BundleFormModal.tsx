import React, { useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Info } from 'lucide-react';
import { adminService } from '../../../../services/adminService';
import { Button } from '../../../../components/ui/Button';
import { Modal } from '../../../../components/ui/Modal';
import { ProductSearchInput } from '../ProductSearchInput';
import { toast } from 'react-hot-toast';
import { useGlobalization } from '../../../../context/GlobalizationContext';

interface BundleFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialData?: any;
}

export const BundleFormModal: React.FC<BundleFormModalProps> = ({
    isOpen,
    onClose,
    initialData
}) => {
    const queryClient = useQueryClient();
    const isEdit = !!initialData;
    const { formatPrice, currency } = useGlobalization();

    const { register, control, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm({
        defaultValues: {
            name: '',
            slug: '',
            description: '',
            bundle_price: 0,
            starts_at: '',
            ends_at: '',
            is_active: true,
            items: [] as any[]
        }
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: "items"
    });

    const items = watch('items');
    const bundlePrice = watch('bundle_price');

    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                reset({
                    name: initialData.name,
                    slug: initialData.slug,
                    description: initialData.description || '',
                    bundle_price: initialData.bundle_price,
                    starts_at: initialData.starts_at ? new Date(initialData.starts_at).toISOString().split('T')[0] : '',
                    ends_at: initialData.ends_at ? new Date(initialData.ends_at).toISOString().split('T')[0] : '',
                    is_active: initialData.is_active ?? true,
                    items: initialData.items.map((item: any) => ({
                        product_id: item.product_id,
                        variant_id: item.variant_id,
                        quantity: item.quantity,
                        product_name: item.product?.name || 'Unknown Product',
                        regular_price: item.product?.sale_price || item.product?.price || 0
                    }))
                });
            } else {
                reset({
                    name: '',
                    slug: '',
                    description: '',
                    bundle_price: 0,
                    starts_at: '',
                    ends_at: '',
                    is_active: true,
                    items: []
                });
            }
        }
    }, [isOpen, initialData, reset]);

    const mutation = useMutation({
        mutationFn: (data: any) => {
            if (isEdit) {
                return adminService.updateBundle(initialData.id, data);
            }
            return adminService.createBundle(data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-bundles'] });
            toast.success(isEdit ? 'Bundle updated successfully' : 'Bundle created successfully');
            onClose();
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to save bundle');
        }
    });

    const handleProductSelect = (product: any) => {
        append({
            product_id: product.id,
            variant_id: null, // Default to base product for now, can extend later
            quantity: 1,
            product_name: product.name,
            regular_price: product.sale_price || product.price
        });
    };

    const regularTotal = items.reduce((sum, item) => sum + (item.regular_price * item.quantity), 0);
    const savings = regularTotal > 0 ? ((regularTotal - bundlePrice) / regularTotal * 100).toFixed(1) : 0;

    const onSubmit = (data: any) => {
        if (data.items.length < 2) {
            toast.error('A bundle must have at least 2 products');
            return;
        }
        mutation.mutate(data);
    };

    if (!isOpen) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Bundle' : 'Create New Bundle'} maxWidth="3xl">
            <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                        <label className="label">Bundle Name *</label>
                        <input
                            {...register('name', { required: 'Name is required' })}
                            className="form-input"
                            placeholder="e.g. Summer Stack"
                        />
                        {errors.name && <span style={{ fontSize: '0.75rem', color: 'var(--error)' }}>{errors.name.message}</span>}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                        <label className="label">Slug</label>
                        <input
                            {...register('slug')}
                            className="form-input"
                            placeholder="auto-generated"
                        />
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                    <label className="label">Description</label>
                    <textarea
                        {...register('description')}
                        className="form-input"
                        rows={3}
                        placeholder="Describe the bundle..."
                    />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--space-md)' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                        <label className="label">Bundle Price *</label>
                        <input
                            type="number"
                            step="0.01"
                            {...register('bundle_price', { required: 'Price required', valueAsNumber: true })}
                            className="form-input"
                            placeholder="0.00"
                        />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                        <label className="label">Starts</label>
                        <input type="date" {...register('starts_at')} className="form-input" />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                        <label className="label">Ends</label>
                        <input type="date" {...register('ends_at')} className="form-input" />
                    </div>
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.875rem' }}>
                    <input type="checkbox" {...register('is_active')} style={{ accentColor: 'var(--primary)', width: '16px', height: '16px' }} />
                    Active
                </label>

                {/* Product search + selected items */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                    <div>
                        <label className="label" style={{ marginBottom: '8px', display: 'block' }}>
                            Bundle Products (min 2)
                        </label>
                        <ProductSearchInput
                            onSelect={handleProductSelect}
                            placeholder="Search to add..."
                            excludeIds={items.map(i => i.product_id)}
                        />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {fields.map((field, index) => (
                            <div key={field.id} style={{
                                display: 'flex', alignItems: 'center', gap: 'var(--space-md)',
                                padding: 'var(--space-md)',
                                background: 'var(--bg-surface)',
                                border: '1px solid var(--border)',
                                borderRadius: 'var(--radius-lg)',
                            }}>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontSize: '0.875rem', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{watch(`items.${index}.product_name`)}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Regular: {formatPrice(watch(`items.${index}.regular_price`))}</div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Qty:</span>
                                    <input
                                        type="number"
                                        {...register(`items.${index}.quantity` as const, { required: true, min: 1 })}
                                        className="form-input"
                                        style={{ width: '60px', padding: '4px 8px', textAlign: 'center', fontSize: '0.85rem' }}
                                    />
                                </div>

                                <button
                                    type="button"
                                    onClick={() => remove(index)}
                                    style={{
                                        background: 'none', border: 'none', cursor: 'pointer',
                                        color: 'var(--text-muted)', padding: '4px', display: 'flex',
                                    }}
                                    onMouseEnter={e => (e.currentTarget.style.color = 'var(--error)')}
                                    onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))}

                        {fields.length === 0 && (
                            <div style={{
                                textAlign: 'center', padding: 'var(--space-xl)',
                                border: '2px dashed var(--border)', borderRadius: 'var(--radius-lg)',
                                color: 'var(--text-muted)', fontSize: '0.875rem',
                            }}>
                                No products in bundle. Use search above to add at least 2 products.
                            </div>
                        )}

                        {fields.length > 0 && (
                            <div style={{
                                marginTop: 'var(--space-md)', padding: 'var(--space-md)',
                                background: 'var(--bg-main)', border: '1px solid var(--border)',
                                borderRadius: 'var(--radius-lg)',
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                            }}>
                                <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                    Regular Total: <span style={{ textDecoration: 'line-through' }}>{formatPrice(regularTotal)}</span>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)' }}>{formatPrice(bundlePrice)}</div>
                                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <Info size={12} /> Save {savings}%
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
                {/* Footer */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-md)', paddingTop: 'var(--space-sm)' }}>
                    <Button variant="outline" type="button" onClick={onClose}>Cancel</Button>
                    <Button type="submit" disabled={mutation.isPending}>
                        {isEdit ? 'Update Bundle' : 'Create Bundle'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};
