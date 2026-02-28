import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { adminService } from '../../../../services/adminService';
import { Button } from '../../../../components/ui/Button';
import { Modal } from '../../../../components/ui/Modal';
import { Select } from '../../../../components/ui/Select';
import { toast } from 'react-hot-toast';

interface CategoryCreateModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: (category: any) => void;
}

export const CategoryCreateModal: React.FC<CategoryCreateModalProps> = ({ isOpen, onClose, onSuccess }) => {
    const queryClient = useQueryClient();
    const { register, handleSubmit, reset, control, formState: { errors } } = useForm({
        defaultValues: {
            name: '',
            parent_id: '',
            description: '',
            is_active: true
        }
    });

    // Fetch existing categories for parent selection
    const { data: categoriesData } = useQuery({
        queryKey: ['admin-categories'],
        queryFn: adminService.getCategories,
        enabled: isOpen
    });

    const categories = categoriesData?.data?.data || [];

    const parentOptions = [
        { value: '', label: 'None (Top Level)' },
        ...categories.map((cat: any) => ({ value: cat.id.toString(), label: cat.name }))
    ];

    const mutation = useMutation({
        mutationFn: adminService.createCategory,
        onSuccess: (response) => {
            queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
            toast.success('Category created successfully');
            reset();
            onSuccess?.(response.data.data);
            onClose();
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to create category');
        }
    });

    const onSubmit = (data: any) => {
        const payload = {
            ...data,
            parent_id: data.parent_id || null
        };
        mutation.mutate(payload);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add New Category" maxWidth="md">
            <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                    <label className="label">Category Name *</label>
                    <input
                        {...register('name', { required: 'Name is required' })}
                        className="form-input"
                        placeholder="e.g. Proteins"
                    />
                    {errors.name && <span style={{ fontSize: '0.75rem', color: 'var(--error)' }}>{errors.name.message}</span>}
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

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-md)', paddingTop: 'var(--space-sm)' }}>
                    <Button variant="outline" type="button" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={mutation.isPending}>
                        {mutation.isPending ? <Loader2 className="animate-spin" size={16} style={{ marginRight: '8px' }} /> : null}
                        Create Category
                    </Button>
                </div>
            </form>
        </Modal>
    );
};
