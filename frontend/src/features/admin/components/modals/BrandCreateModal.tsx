import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { adminService } from '../../../../services/adminService';
import { Button } from '../../../../components/ui/Button';
import { Modal } from '../../../../components/ui/Modal';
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

    const onSubmit = (data: any) => {
        mutation.mutate(data);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Brand' : 'Add New Brand'} maxWidth="md">
            <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                    <label className="label">Brand Name *</label>
                    <input
                        {...register('name', { required: 'Name is required' })}
                        className="form-input"
                        placeholder="e.g. Optimum Nutrition"
                    />
                    {errors.name && <span style={{ fontSize: '0.75rem', color: 'var(--error)' }}>{errors.name.message}</span>}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                    <label className="label">Slug (Optional)</label>
                    <input
                        {...register('slug')}
                        className="form-input"
                        placeholder="Leave empty to auto-generate"
                    />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                    <label className="label">Description</label>
                    <textarea
                        {...register('description')}
                        className="form-input"
                        style={{ minHeight: '80px', resize: 'vertical' }}
                        placeholder="Short description..."
                    />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                    <input
                        type="checkbox"
                        {...register('is_active')}
                        id="is_active_brand"
                        style={{ accentColor: 'var(--primary)', width: '16px', height: '16px' }}
                    />
                    <label htmlFor="is_active_brand" style={{ fontSize: '0.875rem', color: 'var(--text-main)' }}>Active</label>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-md)', paddingTop: 'var(--space-sm)' }}>
                    <Button variant="outline" type="button" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" isLoading={mutation.isPending}>
                        {isEdit ? 'Update Brand' : 'Create Brand'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};

// For backward compatibility until imports are updated
export const BrandCreateModal = BrandFormModal;
