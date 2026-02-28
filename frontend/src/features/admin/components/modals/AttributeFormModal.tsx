import React, { useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Plus, Trash2, GripVertical } from 'lucide-react';
import { adminService } from '../../../../services/adminService';
import { Button } from '../../../../components/ui/Button';
import { Modal } from '../../../../components/ui/Modal';
import { toast } from 'react-hot-toast';

interface AttributeFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: (attribute: any) => void;
    initialData?: any;
}

export const AttributeFormModal: React.FC<AttributeFormModalProps> = ({ isOpen, onClose, onSuccess, initialData }) => {
    const queryClient = useQueryClient();
    const isEdit = !!initialData;

    const { register, handleSubmit, reset, control, watch, formState: { errors } } = useForm({
        defaultValues: {
            name: '',
            type: 'text',
            is_active: true,
            show_price_diff: false,
            sort_order: 0,
            options: [] as Array<{ value: string; label: string; color_code: string; image: string; price_modifier: number }>
        }
    });

    const { fields, append, remove } = useFieldArray({ control, name: 'options' });
    const selectedType = watch('type');

    // Fetch attribute types from API
    const { data: typesData } = useQuery({
        queryKey: ['attribute-types'],
        queryFn: () => adminService.getAttributeTypes(),
        enabled: isOpen
    });

    const attributeTypes = typesData?.data?.data || [];

    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                reset({
                    name: initialData.name || '',
                    type: initialData.type || 'text',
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

    const mutation = useMutation({
        mutationFn: (data: any) => {
            if (isEdit) return adminService.updateAttribute(initialData.id, data);
            return adminService.createAttribute(data);
        },
        onSuccess: (response) => {
            queryClient.invalidateQueries({ queryKey: ['admin-attributes'] });
            toast.success(isEdit ? 'Attribute updated' : 'Attribute created');
            onSuccess?.(response.data.data);
            onClose();
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to save attribute');
        }
    });

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Attribute' : 'New Attribute'} maxWidth="2xl">
            <form
                onSubmit={handleSubmit((data) => mutation.mutate(data))}
                style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}
            >
                {/* Name + Type */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                        <label className="label">Attribute Name *</label>
                        <input
                            {...register('name', { required: 'Name is required' })}
                            className="form-input"
                            placeholder="e.g. Size, Color, Material"
                        />
                        {errors.name && <span style={{ fontSize: '0.75rem', color: 'var(--error)' }}>{errors.name.message as string}</span>}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                        <label className="label">Display Type *</label>
                        <select {...register('type')} className="form-input">
                            {attributeTypes.length > 0
                                ? attributeTypes.map((type: any) => (
                                    <option key={type.value} value={type.value}>{type.label}</option>
                                ))
                                : ['text', 'color', 'image', 'button', 'dropdown', 'radio'].map(t => (
                                    <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                                ))
                            }
                        </select>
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
                    {[
                        { id: 'attr_active', field: 'is_active', label: 'Active' },
                        { id: 'attr_price_diff', field: 'show_price_diff', label: 'Show Price Difference' },
                    ].map(({ id, field, label }) => (
                        <label key={id} htmlFor={id} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 500 }}>
                            <input type="checkbox" id={id} {...register(field as any)} style={{ accentColor: 'var(--primary)', width: '16px', height: '16px' }} />
                            {label}
                        </label>
                    ))}
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem', fontWeight: 500 }}>
                        Sort Order
                        <input
                            type="number"
                            {...register('sort_order')}
                            className="form-input"
                            style={{ width: '70px', padding: '4px 8px' }}
                        />
                    </label>
                </div>

                {/* Options */}
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-md)' }}>
                        <div>
                            <h4 style={{ margin: 0, fontWeight: 700, fontSize: '0.95rem' }}>Options & Swatches</h4>
                            <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: 'var(--text-muted)' }}>{fields.length} option{fields.length !== 1 ? 's' : ''} added</p>
                        </div>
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

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                        {fields.map((field, index) => (
                            <div key={field.id} style={{
                                display: 'flex', alignItems: 'center', gap: 'var(--space-sm)',
                                padding: 'var(--space-md)',
                                background: 'var(--bg-surface)',
                                border: '1px solid var(--border)',
                                borderRadius: 'var(--radius-lg)',
                            }}>
                                <GripVertical size={16} style={{ color: 'var(--text-muted)', cursor: 'grab', flexShrink: 0 }} />

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto auto', gap: 'var(--space-sm)', flex: 1, alignItems: 'center' }}>
                                    <input
                                        {...register(`options.${index}.value` as const, { required: true })}
                                        placeholder="Value (e.g. Red)"
                                        className="form-input"
                                        style={{ padding: '6px 10px', fontSize: '0.85rem' }}
                                    />
                                    <input
                                        {...register(`options.${index}.label` as const)}
                                        placeholder="Label (optional)"
                                        className="form-input"
                                        style={{ padding: '6px 10px', fontSize: '0.85rem' }}
                                    />

                                    {selectedType === 'color' && (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <input
                                                type="color"
                                                {...register(`options.${index}.color_code` as const)}
                                                style={{ width: '32px', height: '32px', borderRadius: '6px', border: '1px solid var(--border)', padding: 0, cursor: 'pointer', background: 'none' }}
                                            />
                                            <input
                                                {...register(`options.${index}.color_code` as const)}
                                                placeholder="#000000"
                                                className="form-input"
                                                style={{ padding: '6px 10px', fontSize: '0.85rem', width: '90px' }}
                                            />
                                        </div>
                                    )}

                                    {selectedType === 'image' && (
                                        <input
                                            {...register(`options.${index}.image` as const)}
                                            placeholder="Image URL"
                                            className="form-input"
                                            style={{ padding: '6px 10px', fontSize: '0.85rem' }}
                                        />
                                    )}

                                    {selectedType !== 'color' && selectedType !== 'image' && <div />}

                                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>± price</span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            {...register(`options.${index}.price_modifier` as const)}
                                            placeholder="0"
                                            className="form-input"
                                            style={{ padding: '6px 8px', fontSize: '0.85rem', width: '75px' }}
                                        />
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => remove(index)}
                                    style={{
                                        background: 'none', border: 'none', cursor: 'pointer',
                                        color: 'var(--text-muted)', padding: '4px', borderRadius: 'var(--radius-sm)',
                                        display: 'flex', alignItems: 'center', flexShrink: 0,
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
                                <Plus size={28} style={{ margin: '0 auto var(--space-sm)', opacity: 0.4 }} />
                                No options added yet. Click "Add Option" to start.
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-md)', paddingTop: 'var(--space-sm)' }}>
                    <Button variant="outline" type="button" onClick={onClose}>Cancel</Button>
                    <Button type="submit" disabled={mutation.isPending}>
                        {mutation.isPending ? <Loader2 size={16} className="animate-spin" style={{ marginRight: '8px' }} /> : null}
                        {isEdit ? 'Update Attribute' : 'Create Attribute'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};
