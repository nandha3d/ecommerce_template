import React from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { X, Loader2 } from 'lucide-react';
import { adminService } from '../../../../services/adminService';
import { Button } from '../../../../components/ui/Button';
import { toast } from 'react-hot-toast';

interface CategoryCreateModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: (category: any) => void;
}

export const CategoryCreateModal: React.FC<CategoryCreateModalProps> = ({ isOpen, onClose, onSuccess }) => {
    const queryClient = useQueryClient();
    const { register, handleSubmit, reset, formState: { errors } } = useForm({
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

    if (!isOpen) return null;

    const onSubmit = (data: any) => {
        const payload = {
            ...data,
            parent_id: data.parent_id || null
        };
        mutation.mutate(payload);
    };

    return (
        <div className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-surface rounded-lg shadow-xl w-full max-w-md border border-border">
                <div className="flex items-center justify-between p-4 border-b border-border">
                    <h3 className="text-lg font-semibold text-text-main">Add New Category</h3>
                    <button onClick={onClose} className="text-text-muted hover:text-text-main">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="p-4 space-y-4">
                    <div className="space-y-1">
                        <label className="text-sm font-medium text-text-secondary">Category Name *</label>
                        <input
                            {...register('name', { required: 'Name is required' })}
                            className="input"
                            placeholder="e.g. Proteins"
                        />
                        {errors.name && <span className="text-xs text-error">{errors.name.message}</span>}
                    </div>

                    <div className="space-y-1">
                        <label className="text-sm font-medium text-text-secondary">Parent Category</label>
                        <select {...register('parent_id')} className="input">
                            <option value="">None (Top Level)</option>
                            {categories.map((cat: any) => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-1">
                        <label className="text-sm font-medium text-text-secondary">Description</label>
                        <textarea
                            {...register('description')}
                            className="input min-h-[80px]"
                            placeholder="Short description..."
                        />
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <Button variant="outline" type="button" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={mutation.isPending}>
                            {mutation.isPending ? <Loader2 className="animate-spin mr-2" size={16} /> : null}
                            Create Category
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};
