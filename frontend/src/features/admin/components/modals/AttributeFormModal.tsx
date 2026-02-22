import React, { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { X, Loader2, Plus, Trash2, GripVertical } from 'lucide-react';
import { adminService } from '../../../../services/adminService';
import { Button } from '../../../../components/ui/Button';
import { toast } from 'react-hot-toast';

interface AttributeFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: (attribute: any) => void;
    initialData?: any;
}

export const AttributeFormModal: React.FC<AttributeFormModalProps> = ({
    isOpen,
    onClose,
    onSuccess,
    initialData
}) => {
    const queryClient = useQueryClient();
    const isEdit = !!initialData;

    const { register, control, handleSubmit, reset, watch, formState: { errors } } = useForm({
        defaultValues: {
            name: '',
            type: 'text',
            is_active: true,
            show_price_diff: false,
            sort_order: 0,
            options: [] as any[]
        }
    });

    const { fields, append, remove, move } = useFieldArray({
        control,
        name: "options"
    });

    const selectedType = watch('type');

    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                reset({
                    name: initialData.name,
                    type: initialData.type,
                    is_active: initialData.is_active ?? true,
                    show_price_diff: initialData.show_price_diff ?? false,
                    sort_order: initialData.sort_order ?? 0,
                    options: initialData.options || []
                });
            } else {
                reset({
                    name: '',
                    type: 'text',
                    is_active: true,
                    show_price_diff: false,
                    sort_order: 0,
                    options: []
                });
            }
        }
    }, [isOpen, initialData, reset]);

    const { data: typesData } = useQuery({
        queryKey: ['admin-attribute-types'],
        queryFn: adminService.getAttributeTypes,
        enabled: isOpen
    });

    const attributeTypes = typesData?.data?.data || [];

    const mutation = useMutation({
        mutationFn: (data: any) => {
            if (isEdit) {
                return adminService.updateAttribute(initialData.id, data);
            }
            return adminService.createAttribute(data);
        },
        onSuccess: (response) => {
            queryClient.invalidateQueries({ queryKey: ['admin-attributes'] });
            toast.success(isEdit ? 'Attribute updated successfully' : 'Attribute created successfully');
            onSuccess?.(response.data.data);
            onClose();
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || `Failed to ${isEdit ? 'update' : 'create'} attribute`);
        }
    });

    if (!isOpen) return null;

    const onSubmit = (data: any) => {
        mutation.mutate(data);
    };

    return (
        <div className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-surface rounded-lg shadow-xl w-full max-w-2xl border border-border flex flex-col max-h-[90vh]">
                <div className="flex items-center justify-between p-4 border-b border-border">
                    <h3 className="text-lg font-semibold text-text-main">
                        {isEdit ? 'Edit Attribute' : 'Add New Attribute'}
                    </h3>
                    <button onClick={onClose} className="text-text-muted hover:text-text-main">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="overflow-y-auto flex-1 p-4 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-sm font-medium text-text-secondary">Attribute Name *</label>
                            <input
                                {...register('name', { required: 'Name is required' })}
                                className="form-input"
                                placeholder="e.g. Size, Color, Material"
                            />
                            {errors.name && <span className="text-xs text-error">{errors.name.message as string}</span>}
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-medium text-text-secondary">Display Type *</label>
                            <select {...register('type')} className="form-input">
                                {attributeTypes.map((type: any) => (
                                    <option key={type.value} value={type.value}>{type.label}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-4 p-4 bg-bg-main rounded-lg border border-border">
                        <div className="flex items-center gap-2">
                            <input type="checkbox" {...register('is_active')} id="attr_active" />
                            <label htmlFor="attr_active" className="text-sm">Active</label>
                        </div>
                        <div className="flex items-center gap-2">
                            <input type="checkbox" {...register('show_price_diff')} id="attr_price_diff" />
                            <label htmlFor="attr_price_diff" className="text-sm">Show Price Difference</label>
                        </div>
                        <div className="flex items-center gap-2">
                            <label className="text-sm">Sort Order</label>
                            <input type="number" {...register('sort_order')} className="form-input w-20 py-1" />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="flex-between">
                            <h4 className="font-semibold text-text-main">Options & Swatches</h4>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                leftIcon={<Plus size={16} />}
                                onClick={() => append({ value: '', label: '', color_code: '', image: '', price_modifier: 0 })}
                            >
                                Add Option
                            </Button>
                        </div>

                        <div className="space-y-2">
                            {fields.map((field, index) => (
                                <div key={field.id} className="flex items-center gap-3 p-3 bg-surface border border-border rounded-lg group">
                                    <div className="cursor-grab text-text-muted">
                                        <GripVertical size={16} />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3 flex-1">
                                        <input
                                            {...register(`options.${index}.value` as const, { required: true })}
                                            placeholder="Value (e.g. Red)"
                                            className="form-input py-1 text-sm"
                                        />
                                        <input
                                            {...register(`options.${index}.label` as const)}
                                            placeholder="Label (optional)"
                                            className="form-input py-1 text-sm"
                                        />

                                        {selectedType === 'color' && (
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="color"
                                                    {...register(`options.${index}.color_code` as const)}
                                                    className="w-8 h-8 rounded border-none p-0 bg-transparent cursor-pointer"
                                                />
                                                <input
                                                    {...register(`options.${index}.color_code` as const)}
                                                    placeholder="#000000"
                                                    className="form-input py-1 text-sm flex-1"
                                                />
                                            </div>
                                        )}

                                        {selectedType === 'image' && (
                                            <input
                                                {...register(`options.${index}.image` as const)}
                                                placeholder="Image URL"
                                                className="form-input py-1 text-sm"
                                            />
                                        )}

                                        {(selectedType !== 'color' && selectedType !== 'image') && (
                                            <div className="col-span-1"></div>
                                        )}

                                        <div className="flex items-center gap-2">
                                            <span className="text-xs text-text-muted">+</span>
                                            <input
                                                type="number"
                                                step="0.01"
                                                {...register(`options.${index}.price_modifier` as const)}
                                                placeholder="Price ±"
                                                className="form-input py-1 text-sm w-full"
                                            />
                                        </div>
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
                                <div className="text-center py-8 border border-border border-dashed rounded-lg text-text-muted">
                                    No options added yet. Click "Add Option" to start.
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
                        {isEdit ? 'Update Attribute' : 'Create Attribute'}
                    </Button>
                </div>
            </div>
        </div>
    );
};
