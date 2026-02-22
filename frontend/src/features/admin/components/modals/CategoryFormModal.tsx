import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { X, Loader2, Upload } from 'lucide-react';
import { adminService } from '../../../../services/adminService';
import { Button } from '../../../../components/ui/Button';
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

    const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm({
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
                    parent_id: initialData.parent_id || '',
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
                return adminService.updateCategory(initialData.id, formData);
            }
            return adminService.createCategory(formData);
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

    if (!isOpen) return null;

    const onSubmit = (data: any) => {
        mutation.mutate(data);
    };

    return (
        <div className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-surface rounded-lg shadow-xl w-full max-w-md border border-border">
                <div className="flex items-center justify-between p-4 border-b border-border">
                    <h3 className="text-lg font-semibold text-text-main">
                        {isEdit ? 'Edit Category' : 'Add New Category'}
                    </h3>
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
                        {errors.name && <span className="text-xs text-error">{errors.name.message as string}</span>}
                    </div>

                    <div className="space-y-1">
                        <label className="text-sm font-medium text-text-secondary">Parent Category</label>
                        <select {...register('parent_id')} className="input">
                            <option value="">None (Top Level)</option>
                            {categories.map((cat: any) => (
                                // Prevent selecting self as parent or children (simplified for now)
                                cat.id !== initialData?.id && (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                )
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

                    <div className="space-y-1">
                        <label className="text-sm font-medium text-text-secondary">Image</label>
                        <div className="border border-border dashed rounded-md p-4 text-center cursor-pointer hover:bg-neutral transition-colors relative">
                            <input
                                type="file"
                                {...register('image')}
                                accept="image/*"
                                className="absolute inset-0 opacity-0 cursor-pointer"
                            />
                            <div className="flex flex-col items-center">
                                <Upload size={20} className="text-text-muted mb-2" />
                                <span className="text-xs text-text-secondary">Click to upload image</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <input type="checkbox" {...register('is_active')} id="is_active" className="rounded border-border text-primary focus:ring-primary" />
                        <label htmlFor="is_active" className="text-sm text-text-main">Active</label>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <Button variant="outline" type="button" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={mutation.isPending}>
                            {mutation.isPending ? <Loader2 className="animate-spin mr-2" size={16} /> : null}
                            {isEdit ? 'Update Category' : 'Create Category'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};
