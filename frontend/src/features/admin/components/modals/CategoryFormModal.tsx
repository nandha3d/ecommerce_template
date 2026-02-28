import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useForm, Controller } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Upload } from 'lucide-react';
import { adminService } from '../../../../services/adminService';
import { Button } from '../../../../components/ui/Button';
import { Modal } from '../../../../components/ui/Modal';
import { Select } from '../../../../components/ui/Select';
import { toast } from 'react-hot-toast';

interface CategoryFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: (category: any) => void;
    initialData?: any; // If present, mode is EDIT
}

export const CategoryFormModal: React.FC<CategoryFormModalProps> = ({
    isOpen,
    onClose,
    onSuccess,
    initialData
}) => {
    const queryClient = useQueryClient();
    const isEdit = !!initialData;

    const { register, handleSubmit, reset, control, formState: { errors } } = useForm({
        defaultValues: {
            name: '',
            parent_id: '',
            description: '',
            image: null as File | null,
            is_active: true
        }
    });

    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                reset({
                    name: initialData.name,
                    parent_id: initialData.parent_id?.toString() || '',
                    description: initialData.description || '',
                    is_active: initialData.is_active ?? true,
                    image: null // Reset image input
                });
            } else {
                reset({
                    name: '',
                    parent_id: '',
                    description: '',
                    is_active: true,
                    image: null
                });
            }
        }
    }, [isOpen, initialData, reset]);

    // Fetch existing categories for parent selection
    const { data: categoriesData } = useQuery({
        queryKey: ['admin-categories'],
        queryFn: adminService.getCategories,
        enabled: isOpen
    });

    const categories = categoriesData?.data?.data || [];

    // Build parent category options for themed Select
    const parentOptions = [
        { value: '', label: 'None (Top Level)' },
        ...categories
            .filter((cat: any) => cat.id !== initialData?.id)
            .map((cat: any) => ({ value: cat.id.toString(), label: cat.name }))
    ];

    const mutation = useMutation({
        mutationFn: async (data: any) => {
            const formData = new FormData();
            formData.append('name', data.name);
            if (data.parent_id) formData.append('parent_id', data.parent_id);
            if (data.description) formData.append('description', data.description);
            formData.append('is_active', data.is_active ? '1' : '0');

            if (data.image && data.image[0]) {
                formData.append('image', data.image[0]);
            }

            // For Laravel PUT/PATCH with FormData, we need _method=PUT
            if (isEdit) {
                formData.append('_method', 'PUT');
                return adminService.updateCategory(initialData.id, formData as any);
            }
            return adminService.createCategory(formData as any);
        },
        onSuccess: (response) => {
            queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
            toast.success(isEdit ? 'Category updated successfully' : 'Category created successfully');
            onSuccess?.(response.data.data);
            onClose();
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || `Failed to ${isEdit ? 'update' : 'create'} category`);
        }
    });

    const onSubmit = (data: any) => {
        mutation.mutate(data);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Category' : 'Add New Category'} maxWidth="md">
            <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                    <label className="label">Category Name *</label>
                    <input
                        {...register('name', { required: 'Name is required' })}
                        className="form-input"
                        placeholder="e.g. Proteins"
                    />
                    {errors.name && <span style={{ fontSize: '0.75rem', color: 'var(--error)' }}>{errors.name.message as string}</span>}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                    <label className="label">Parent Category</label>
                    <Controller
                        name="parent_id"
                        control={control}
                        render={({ field }) => (
                            <Select
                                options={parentOptions}
                                value={field.value}
                                onChange={field.onChange}
                                placeholder="Select parent category"
                                clearable
                            />
                        )}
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

                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                    <label className="label">Image</label>
                    <div style={{
                        border: '2px dashed var(--border)',
                        borderRadius: 'var(--radius-md)',
                        padding: 'var(--space-lg)',
                        textAlign: 'center',
                        cursor: 'pointer',
                        position: 'relative',
                        background: 'var(--bg-main)',
                        transition: 'var(--transition)',
                    }}>
                        <input
                            type="file"
                            {...register('image')}
                            accept="image/*"
                            style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }}
                        />
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-xs)' }}>
                            <Upload size={20} style={{ color: 'var(--text-muted)' }} />
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Click to upload image</span>
                        </div>
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                    <input
                        type="checkbox"
                        {...register('is_active')}
                        id="is_active"
                        style={{ accentColor: 'var(--primary)', width: '16px', height: '16px' }}
                    />
                    <label htmlFor="is_active" style={{ fontSize: '0.875rem', color: 'var(--text-main)' }}>Active</label>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-md)', paddingTop: 'var(--space-sm)' }}>
                    <Button variant="outline" type="button" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={mutation.isPending}>
                        {mutation.isPending ? <Loader2 className="animate-spin" size={16} style={{ marginRight: '8px' }} /> : null}
                        {isEdit ? 'Update Category' : 'Create Category'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};
