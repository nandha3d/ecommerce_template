import React, { useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X, Plus, Trash2, Package, Info } from 'lucide-react';
import { adminService } from '../../../../services/adminService';
import { Button } from '../../../../components/ui/Button';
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
        <div className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-surface rounded-lg shadow-xl w-full max-w-3xl border border-border flex flex-col max-h-[90vh]">
                <div className="flex items-center justify-between p-4 border-b border-border">
                    <h3 className="text-lg font-semibold text-text-main">
                        {isEdit ? 'Edit Bundle' : 'Create New Bundle'}
                    </h3>
                    <button onClick={onClose} className="text-text-muted hover:text-text-main">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="overflow-y-auto flex-1 p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-sm font-medium text-text-secondary">Bundle Name *</label>
                            <input
                                {...register('name', { required: 'Name is required' })}
                                className="form-input"
                                placeholder="e.g. Summer Essentials Kit"
                                onChange={(e) => {
                                    register('name').onChange(e);
                                    if (!isEdit) {
                                        setValue('slug', e.target.value.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, ''));
                                    }
                                }}
                            />
                            {errors.name && <span className="text-xs text-error">{errors.name.message as string}</span>}
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-medium text-text-secondary">Slug *</label>
                            <input
                                {...register('slug', { required: 'Slug is required' })}
                                className="form-input"
                                placeholder="summer-essentials-kit"
                            />
                            {errors.slug && <span className="text-xs text-error">{errors.slug.message as string}</span>}
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-sm font-medium text-text-secondary">Description</label>
                        <textarea
                            {...register('description')}
                            className="form-input"
                            rows={2}
                            placeholder="Briefly describe what's in this bundle..."
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-fit items-end">
                        <div className="space-y-1">
                            <label className="text-sm font-medium text-text-secondary">Bundle Price ({currency.symbol}) *</label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">{currency.symbol}</span>
                                <input
                                    type="number"
                                    {...register('bundle_price', { required: true, min: 0 })}
                                    className="form-input pl-7"
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-2 p-3 bg-bg-main rounded-lg border border-border">
                            <input type="checkbox" {...register('is_active')} id="bundle_active" />
                            <label htmlFor="bundle_active" className="text-sm font-medium">Active</label>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-sm font-medium text-text-secondary">Start Date</label>
                            <input type="date" {...register('starts_at')} className="form-input" />
                        </div>
                        <div className="space-y-1">
                            <label className="text-sm font-medium text-text-secondary">End Date</label>
                            <input type="date" {...register('ends_at')} className="form-input" />
                        </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-border">
                        <div className="flex-between">
                            <h4 className="font-semibold text-text-main flex items-center gap-2">
                                <Package size={18} className="text-primary" />
                                Bundle Products
                            </h4>
                            <div className="w-64">
                                <ProductSearchInput
                                    onSelect={handleProductSelect}
                                    placeholder="Search to add..."
                                    excludeIds={items.map(i => i.product_id)}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            {fields.map((field, index) => (
                                <div key={field.id} className="flex items-center gap-4 p-3 bg-surface border border-border rounded-lg group">
                                    <div className="flex-1 min-w-0">
                                        <div className="text-sm font-medium text-text-main truncate">{watch(`items.${index}.product_name`)}</div>
                                        <div className="text-xs text-text-muted">Regular: {formatPrice(watch(`items.${index}.regular_price`))}</div>
                                    </div>

                                    <div className="flex items-center gap-2 shrink-0">
                                        <label className="text-xs text-text-muted">Qty:</label>
                                        <input
                                            type="number"
                                            {...register(`items.${index}.quantity` as const, { required: true, min: 1 })}
                                            className="form-input py-1 px-2 w-16 text-center text-sm"
                                        />
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => remove(index)}
                                        className="text-text-muted hover:text-error p-1"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ))}

                            {fields.length === 0 && (
                                <div className="text-center py-8 border border-border border-dashed rounded-lg text-text-muted text-sm">
                                    No products in bundle. Use search above to add at least 2 products.
                                </div>
                            )}

                            {fields.length > 0 && (
                                <div className="mt-4 p-4 bg-primary/5 border border-primary/20 rounded-lg flex justify-between items-center">
                                    <div className="text-sm text-text-secondary">
                                        Regular Total: <span className="line-through">{formatPrice(regularTotal)}</span>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-lg font-bold text-primary">{formatPrice(bundlePrice)}</div>
                                        <div className="text-xs font-semibold text-success flex items-center gap-1">
                                            <Info size={12} /> Save {savings}%
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </form>

                <div className="p-4 border-t border-border flex justify-end gap-3">
                    <Button variant="ghost" type="button" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" onClick={handleSubmit(onSubmit)} isLoading={mutation.isPending}>
                        {isEdit ? 'Update Bundle' : 'Create Bundle'}
                    </Button>
                </div>
            </div>
        </div>
    );
};
