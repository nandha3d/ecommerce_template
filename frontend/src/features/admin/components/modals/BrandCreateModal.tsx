import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X, Loader2 } from 'lucide-react';
import { adminService } from '../../../../services/adminService';
import { Button } from '../../../../components/ui/Button';
import { toast } from 'react-hot-toast';

interface BrandFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: (brand: any) => void;
    initialData?: any;
}

export const BrandFormModal: React.FC<BrandFormModalProps> = ({ isOpen, onClose, onSuccess, initialData }) => {
    const queryClient = useQueryClient();
    const isEdit = !!initialData;

    const { register, handleSubmit, reset, formState: { errors } } = useForm({
        defaultValues: {
            name: '',
            slug: '',
            description: '',
            is_active: true
        }
    });

    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                reset({
                    name: initialData.name || '',
                    slug: initialData.slug || '',
                    description: initialData.description || '',
                    is_active: initialData.is_active ?? true
                });
            } else {
                reset({
                    name: '',
                    slug: '',
                    description: '',
                    is_active: true
                });
            }
        }
    }, [isOpen, initialData, reset]);

    const mutation = useMutation({
        mutationFn: (data: any) => {
            if (isEdit) {
                return adminService.updateBrand(initialData.id, data);
            }
            return adminService.createBrand(data);
        },
        onSuccess: (response) => {
            queryClient.invalidateQueries({ queryKey: ['admin-brands'] });
            toast.success(isEdit ? 'Brand updated successfully' : 'Brand created successfully');
            onSuccess?.(response.data.data);
            onClose();
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || `Failed to ${isEdit ? 'update' : 'create'} brand`);
        }
    });

    if (!isOpen) return null;

    const onSubmit = (data: any) => {
        mutation.mutate(data);
    };

    return (
        <div className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-surface rounded-lg shadow-xl w-full max-w-md border border-border">
                <div className="flex items-center justify-between p-4 border-b border-border">
                    <h3 className="text-lg font-semibold text-text-main">
                        {isEdit ? 'Edit Brand' : 'Add New Brand'}
                    </h3>
                    <button onClick={onClose} className="text-text-muted hover:text-text-main">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="p-4 space-y-4">
                    <div className="space-y-1">
                        <label className="text-sm font-medium text-text-secondary">Brand Name *</label>
                        <input
                            {...register('name', { required: 'Name is required' })}
                            className="form-input"
                            placeholder="e.g. Optimum Nutrition"
                        />
                        {errors.name && <span className="text-xs text-error">{errors.name.message}</span>}
                    </div>

                    <div className="space-y-1">
                        <label className="text-sm font-medium text-text-secondary">Slug (Optional)</label>
                        <input
                            {...register('slug')}
                            className="form-input"
                            placeholder="Leave empty to auto-generate"
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-sm font-medium text-text-secondary">Description</label>
                        <textarea
                            {...register('description')}
                            className="form-input min-h-[80px]"
                            placeholder="Short description..."
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <input type="checkbox" {...register('is_active')} id="is_active_brand" />
                        <label htmlFor="is_active_brand" className="text-sm text-text-main">Active</label>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <Button variant="ghost" type="button" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button type="submit" isLoading={mutation.isPending}>
                            {isEdit ? 'Update Brand' : 'Create Brand'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// For backward compatibility until imports are updated
export const BrandCreateModal = BrandFormModal;
